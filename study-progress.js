import { all, one, run, hosted } from './storage.js';
import { fail, lessons } from './learning.js';
import { classGrade, schoolClasses, schoolGrades } from './public/school-classes.js';

const adminLogins = new Set((process.env.ADMIN_LOGINS || '').split(';')
  .map(login=>login.trim().normalize('NFC').toLocaleLowerCase('vi')).filter(Boolean));
export const isAdminLogin = login => adminLogins.has(login);
const scoreValue = hosted ? "CAST(CAST(a.result AS JSON) ->> 'score' AS DOUBLE PRECISION)" : "json_extract(a.result,'$.score')";
const grades = schoolGrades;
const activeClass = 'u.school_class IN ('+schoolClasses.map(name=>"'"+name+"'").join(',')+')';
const submission = 'COALESCE(a.submitted_at,a.date)';
const dayOfSubmission = hosted
  ? `to_char(${submission}::timestamptz AT TIME ZONE 'Asia/Ho_Chi_Minh','YYYY-MM-DD')`
  : `date(${submission}, '+7 hours')`;
const dayMs = 86400000;
const vietnamOffset = 7 * 3600000;
const iso = time => new Date(time).toISOString();
const dateKey = time => iso(time).slice(0,10);

export function recordStudentVisit(id,visitId) {
  return run(`INSERT INTO student_visits(user_id,visit_id,day) VALUES(?,?,?)
    ON CONFLICT(user_id,visit_id) DO NOTHING`,id,visitId,dateKey(Date.now()+vietnamOffset));
}

function reportPeriod(params) {
  const days = Number(params.get('days') || 30);
  if (![7,30,90].includes(days)) fail(400,'Hãy chọn khoảng 7, 30 hoặc 90 ngày.');
  const today = Date.parse(dateKey(Date.now()+vietnamOffset)+'T00:00:00Z');
  const start = today - (days-1)*dayMs;
  return {
    days, first:dateKey(start), last:dateKey(today), from:iso(start-vietnamOffset),
    until:iso(today+dayMs-vietnamOffset), start
  };
}

async function activityReport(scope,args,period) {
  const [visits,attempts] = await Promise.all([
    all(`SELECT v.day,CAST(COUNT(*) AS INTEGER) count FROM student_visits v JOIN users u ON u.id=v.user_id
      WHERE ${scope} AND v.day BETWEEN ? AND ? GROUP BY v.day`,...args,period.first,period.last),
    all(`SELECT ${dayOfSubmission} AS "day",a.mode,CAST(COUNT(*) AS INTEGER) AS count
      FROM attempts a JOIN users u ON u.id=a.user_id WHERE ${scope} AND a.result IS NOT NULL
      AND ${submission}>=? AND ${submission}<? GROUP BY 1,a.mode`,...args,period.from,period.until)
  ]);
  const days = new Map(Array.from({length:period.days},(_,index)=>{
    const day = dateKey(period.start+index*dayMs);
    return [day,{day,visits:0,practice:0,exams:0}];
  }));
  for (const row of visits) if (days.has(row.day)) days.get(row.day).visits = row.count;
  for (const row of attempts) {
    const kind = {practice:'practice',exam:'exams'}[row.mode];
    if (kind && days.has(row.day)) days.get(row.day)[kind] = row.count;
  }
  const series = [...days.values()];
  const totals = series.reduce((sum,day)=>({
    visits:sum.visits+day.visits,practice:sum.practice+day.practice,exams:sum.exams+day.exams
  }),{visits:0,practice:0,exams:0});
  return {days:period.days,series,totals};
}

export async function learningProgress(id,assignedOnly=false) {
  const scope = assignedOnly ? ` AND EXISTS (SELECT 1 FROM users u WHERE u.id=a.user_id AND ${activeClass})` : '';
  const attempts = await all(`SELECT grade,mode,lesson,${submission} date,result FROM attempts a
    WHERE user_id=? AND result IS NOT NULL${scope} ORDER BY date DESC,id DESC`,id);
  const books = new Map(grades.map(grade=>[grade,new Map(lessons(grade).filter(l=>l.questions.length).map(l=>[l.id,l.title]))]));
  const lessonsSeen = new Map(grades.map(grade=>[grade,new Set()]));
  const misses = new Map();
  const history = attempts.map(({result,...attempt}) => {
    const {score,total,objectiveScore,items=[]} = JSON.parse(result);
    for (const item of items) {
      if (item.correct === null || !books.get(attempt.grade)?.has(item.lessonId)) continue;
      if (item.answered !== false) lessonsSeen.get(attempt.grade).add(item.lessonId);
      const key = attempt.grade+'|'+item.lessonId;
      const previous = misses.get(key) || {incorrect:0,count:0};
      previous.count++;
      previous.incorrect += Number(!item.correct);
      misses.set(key,previous);
    }
    return {...attempt,score,total,objectiveScore};
  });
  const weakest = [...misses].filter(([,value])=>value.incorrect)
    .sort((a,b)=>b[1].incorrect/b[1].count-a[1].incorrect/a[1].count)[0];
  let recommendation = null;
  if (weakest) {
    const [grade,id] = weakest[0].split('|');
    recommendation = {grade:Number(grade),id,title:books.get(Number(grade)).get(id)};
  }
  const progress = grades.map(grade=>{
    const records = history.filter(attempt=>attempt.grade===grade);
    const practice = records.filter(attempt=>attempt.mode==='practice');
    const exams = records.filter(attempt=>attempt.mode==='exam');
    return {
      grade, reviewed:lessonsSeen.get(grade).size, lessonsTotal:books.get(grade).size,
      practice:practice.length,
      averagePractice:practice.length ? practice.reduce((sum,attempt)=>sum+attempt.score,0)/practice.length : null,
      exams:exams.length,
      averageExam:exams.length ? exams.reduce((sum,attempt)=>sum+attempt.score,0)/exams.length : null
    };
  });
  return {attempts:history,progress,recommendation};
}

const learner = "u.role='student' AND u.guest_until IS NULL";
const studentProfile = `u.id,u.name,u.login username,u.grade,CASE WHEN ${activeClass} THEN u.school_class ELSE NULL END "className"`;
const pageSize = 25;

export async function studentManagement(user,method,record,params,body) {
  if (!user) fail(401,'Hãy đăng nhập để tiếp tục.');
  if (user.role !== 'teacher') fail(403,'Tính năng này dành cho giáo viên và quản trị viên.');
  const scope = learner + (user.isAdmin ? '' : ' AND '+activeClass);
  if (!record && method === 'GET') {
    const query = params.get('q')?.trim().normalize('NFC').toLocaleLowerCase('vi').slice(0,64) || '';
    const grade = Number(params.get('grade'));
    const classFilter = params.get('className');
    const statusFilter = params.get('status') || '';
    if (!['','both','scored','practiced','submitted'].includes(statusFilter)) fail(400,'Bộ lọc trạng thái không hợp lệ.');
    const offset = Number(params.get('offset') || 0);
    if (!Number.isSafeInteger(offset) || offset < 0 || offset > 2147483647) fail(400,'Trang danh sách không hợp lệ.');
    const period = reportPeriod(params);
    const classConditions = [scope];
    const classArgs = [];
    if (grades.includes(grade)) { classConditions.push('u.grade=?'); classArgs.push(grade); }
    if (classFilter === 'unassigned' && user.isAdmin) classConditions.push(`(u.school_class IS NULL OR NOT (${activeClass}))`);
    else if (classFilter) {
      if (!classGrade(classFilter)) fail(400,'Lớp không hợp lệ.');
      classConditions.push('u.school_class=?');
      classArgs.push(classFilter);
    }
    const conditions = [...classConditions];
    const args = [...classArgs];
    if (query) {
      conditions.push("(u.login LIKE ? ESCAPE '!' OR u.name_search LIKE ? ESCAPE '!')");
      const pattern = '%'+query.replace(/[!%_]/g,'!$&')+'%';
      args.push(pattern,pattern);
    }
    const outerWhere = statusFilter === 'both'
      ? ' WHERE "averagePractice" IS NOT NULL AND "averageExam" IS NOT NULL'
      : statusFilter === 'scored'
        ? ' WHERE COALESCE("averagePractice",0) > 0 OR COALESCE("averageExam",0) > 0'
        : statusFilter === 'practiced'
          ? ' WHERE "practiceAttempts" > 0 AND COALESCE("averagePractice", 0) > 0'
          : statusFilter === 'submitted'
            ? ' WHERE attempts > 0'
            : '';
    const rows = await all(`SELECT id,name,username,grade,"className",attempts,"practiceAttempts","averagePractice",visits,"periodAttempts","averageExam","lastDate"
      FROM (SELECT ${studentProfile},
        COALESCE(u.name_search,u.login) "sortName",
        (SELECT CAST(COUNT(*) AS INTEGER) FROM attempts a WHERE a.user_id=u.id AND a.result IS NOT NULL) attempts,
        (SELECT CAST(COUNT(*) AS INTEGER) FROM attempts a WHERE a.user_id=u.id AND a.result IS NOT NULL AND a.mode='practice') "practiceAttempts",
        (SELECT AVG(${scoreValue}) FROM attempts a WHERE a.user_id=u.id AND a.result IS NOT NULL AND a.mode='practice') "averagePractice",
        (SELECT CAST(COUNT(*) AS INTEGER) FROM student_visits v WHERE v.user_id=u.id AND v.day BETWEEN ? AND ?) visits,
        (SELECT CAST(COUNT(*) AS INTEGER) FROM attempts a WHERE a.user_id=u.id AND a.result IS NOT NULL AND ${submission}>=? AND ${submission}<?) "periodAttempts",
        (SELECT AVG(${scoreValue}) FROM attempts a WHERE a.user_id=u.id AND a.result IS NOT NULL AND a.mode='exam') "averageExam",
        (SELECT MAX(${submission}) FROM attempts a WHERE a.user_id=u.id AND a.result IS NOT NULL) "lastDate"
        FROM users u WHERE ${conditions.join(' AND ')}) ranked${outerWhere}
      ORDER BY CASE
        WHEN COALESCE("averagePractice",0) > 0 AND COALESCE("averageExam",0) > 0 THEN 0
        WHEN "averagePractice" IS NOT NULL AND "averageExam" IS NOT NULL THEN 1
        WHEN COALESCE("averagePractice",0) > 0 OR COALESCE("averageExam",0) > 0 THEN 2
        WHEN attempts > 0 THEN 3
        WHEN visits > 0 THEN 4
        ELSE 5
      END,
      (COALESCE("averagePractice",0) + COALESCE("averageExam",0)) DESC,
      COALESCE("averagePractice",-1) DESC,
      COALESCE("averageExam",-1) DESC,
      "practiceAttempts" DESC,
      "periodAttempts" DESC,
      attempts DESC,
      visits DESC,
      COALESCE("lastDate",'') DESC,
      "sortName",
      id
      LIMIT ? OFFSET ?`,
      period.first,period.last,period.from,period.until,...args,pageSize+1,offset);
    const counts = new Map((await all(`SELECT u.school_class "className",CAST(COUNT(*) AS INTEGER) count
      FROM users u WHERE ${scope} GROUP BY u.school_class`)).map(row=>[row.className,row.count]));
    const classes = schoolClasses.map(name=>({name,grade:classGrade(name),studentCount:counts.get(name) || 0}));
    const teachers = user.isAdmin ? await all("SELECT name,login username FROM users WHERE role='teacher' AND site_admin=0 ORDER BY login,id") : [];
    const unassigned = [...counts].reduce((sum,[name,count])=>sum+(classGrade(name) ? 0 : count),0);
    const activity = await activityReport(classConditions.join(' AND '),classArgs,period);
    return {students:rows.slice(0,pageSize),classes,teachers,unassigned:user.isAdmin ? unassigned : null,activity,
      next:rows.length>pageSize ? offset+pageSize : null};
  }
  if (!record) fail(405,'Phương thức không hợp lệ.');
  const id = Number(record);
  if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) fail(404,'Không tìm thấy học sinh.');
  if (method === 'POST') {
    const {className} = body;
    const grade = classGrade(className);
    if (!grade && !(user.isAdmin && className === null)) fail(400,'Hãy chọn một lớp hợp lệ.');
    const saved = await one(`UPDATE users AS u SET school_class=?,grade=COALESCE(?,grade)
      WHERE ${scope} AND u.id=? RETURNING id`,className,grade,id);
    if (!saved) fail(404,'Không tìm thấy học sinh trong phạm vi quản lý.');
    return {id:saved.id};
  }
  if (method !== 'GET') fail(405,'Phương thức không hợp lệ.');
  const student = await one(`SELECT ${studentProfile} FROM users u WHERE ${scope} AND u.id=?`,id);
  if (!student) fail(404,'Không tìm thấy học sinh trong phạm vi quản lý.');
  const [progress,activity] = await Promise.all([
    learningProgress(id,!user.isAdmin),activityReport(scope+' AND u.id=?',[id],reportPeriod(params))
  ]);
  return {student,...progress,activity};
}
