import { all, one, hosted } from './storage.js';
import { fail, lessons } from './learning.js';
import { classGrade, schoolClasses, schoolGrades } from './public/school-classes.js';

const adminLogins = new Set((process.env.ADMIN_LOGINS || '').split(';')
  .map(login=>login.trim().normalize('NFC').toLocaleLowerCase('vi')).filter(Boolean));
export const isAdminLogin = login => adminLogins.has(login);
const scoreValue = hosted ? "CAST(CAST(a.result AS JSON) ->> 'score' AS DOUBLE PRECISION)" : "json_extract(a.result,'$.score')";
const grades = schoolGrades;

export async function learningProgress(id,assignedOnly=false) {
  const scope = assignedOnly ? ' AND EXISTS (SELECT 1 FROM users WHERE id=a.user_id AND school_class IS NOT NULL)' : '';
  const attempts = await all(`SELECT grade,mode,lesson,date,result FROM attempts a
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
    const exams = records.filter(attempt=>attempt.mode==='exam');
    return {
      grade, reviewed:lessonsSeen.get(grade).size, lessonsTotal:books.get(grade).size,
      practice:records.length-exams.length, exams:exams.length,
      averageExam:exams.length ? exams.reduce((sum,attempt)=>sum+attempt.score,0)/exams.length : null
    };
  });
  return {attempts:history,progress,recommendation};
}

const learner = "u.role='student' AND u.guest_until IS NULL";
const studentProfile = 'u.id,u.name,u.login username,u.grade,u.school_class "className"';
const pageSize = 25;

export async function studentManagement(user,method,record,params,body) {
  if (!user) fail(401,'Hãy đăng nhập để tiếp tục.');
  if (user.role !== 'teacher') fail(403,'Tính năng này dành cho giáo viên và quản trị viên.');
  const scope = learner + (user.isAdmin ? '' : ' AND u.school_class IS NOT NULL');
  if (!record && method === 'GET') {
    const query = params.get('q')?.trim().normalize('NFC').toLocaleLowerCase('vi').slice(0,64) || '';
    const grade = Number(params.get('grade'));
    const classFilter = params.get('className');
    const offset = Number(params.get('offset') || 0);
    if (!Number.isSafeInteger(offset) || offset < 0 || offset > 2147483647) fail(400,'Trang danh sách không hợp lệ.');
    const conditions = [scope];
    const args = [];
    if (query) {
      conditions.push("(u.login LIKE ? ESCAPE '!' OR u.name_search LIKE ? ESCAPE '!')");
      const pattern = '%'+query.replace(/[!%_]/g,'!$&')+'%';
      args.push(pattern,pattern);
    }
    if (grades.includes(grade)) { conditions.push('u.grade=?'); args.push(grade); }
    if (classFilter === 'unassigned' && user.isAdmin) conditions.push('u.school_class IS NULL');
    else if (classFilter) {
      if (!classGrade(classFilter)) fail(400,'Lớp không hợp lệ.');
      conditions.push('u.school_class=?');
      args.push(classFilter);
    }
    const rows = await all(`SELECT ${studentProfile},
      (SELECT CAST(COUNT(*) AS INTEGER) FROM attempts a WHERE a.user_id=u.id AND a.result IS NOT NULL) attempts,
      (SELECT AVG(${scoreValue}) FROM attempts a WHERE a.user_id=u.id AND a.result IS NOT NULL AND a.mode='exam') "averageExam",
      (SELECT MAX(a.date) FROM attempts a WHERE a.user_id=u.id AND a.result IS NOT NULL) "lastDate"
      FROM users u WHERE ${conditions.join(' AND ')} ORDER BY COALESCE(u.name_search,u.login),u.id LIMIT ? OFFSET ?`,...args,pageSize+1,offset);
    const counts = new Map((await all(`SELECT u.school_class "className",CAST(COUNT(*) AS INTEGER) count
      FROM users u WHERE ${scope} GROUP BY u.school_class`)).map(row=>[row.className,row.count]));
    const classes = schoolClasses.map(name=>({name,grade:classGrade(name),studentCount:counts.get(name) || 0}));
    const teachers = user.isAdmin ? await all("SELECT name,login username FROM users WHERE role='teacher' AND site_admin=0 ORDER BY login,id") : [];
    return {students:rows.slice(0,pageSize),classes,teachers,unassigned:user.isAdmin ? counts.get(null) || 0 : null,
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
  return {student,...await learningProgress(id,!user.isAdmin)};
}
