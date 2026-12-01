import { all, one, hosted } from './storage.js';
import { fail, lessons } from './learning.js';

const adminLogins = new Set((process.env.ADMIN_LOGINS || '').split(';')
  .map(login=>login.trim().normalize('NFC').toLocaleLowerCase('vi')).filter(Boolean));
export const isAdminLogin = login => adminLogins.has(login);
const scoreValue = hosted ? "CAST(CAST(a.result AS JSON) ->> 'score' AS DOUBLE PRECISION)" : "json_extract(a.result,'$.score')";
const grades = [8,9];

export async function learningProgress(id,teacherId) {
  const owner = teacherId === undefined ? '' : ' AND EXISTS (SELECT 1 FROM users WHERE id=a.user_id AND teacher_id=?)';
  const params = teacherId === undefined ? [id] : [id,teacherId];
  const attempts = await all('SELECT grade,mode,lesson,date,result FROM attempts a WHERE user_id=? AND result IS NOT NULL'+owner+' ORDER BY date DESC,id DESC',...params);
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

export function legacyClassResults(id) {
  return all(`SELECT u.name,CAST(COUNT(a.id) AS INTEGER) attempts,
    COALESCE(SUM(${scoreValue}),0) score,CAST(COUNT(a.id)*10 AS INTEGER) total,MAX(a.date) "lastDate",
    (SELECT lesson FROM attempts WHERE user_id=u.id AND result IS NOT NULL ORDER BY date DESC LIMIT 1) "lastLesson"
    FROM users u LEFT JOIN attempts a ON a.user_id=u.id AND a.result IS NOT NULL
    WHERE u.teacher_id=? GROUP BY u.id ORDER BY u.name`,id);
}

const learner = "u.role='student' AND u.guest_until IS NULL";
const studentProfile = 'u.id,u.name,u.grade,u.teacher_id "teacherId",t.name "teacherName",t.class_code "classCode"';
const classJoin = 'FROM users u LEFT JOIN users t ON t.id=u.teacher_id';
const pageSize = 25;

export async function studentManagement(user,method,record,params,body) {
  if (!user) fail(401,'Hãy đăng nhập để tiếp tục.');
  if (user.role !== 'teacher') fail(403,'Tính năng này dành cho giáo viên và quản trị viên.');
  const scope = learner + (user.isAdmin ? '' : ' AND u.teacher_id=?');
  const owner = user.isAdmin ? [] : [user.id];
  if (!record && method === 'GET') {
    const query = params.get('q')?.trim().normalize('NFC').toLocaleLowerCase('vi').slice(0,64) || '';
    const grade = Number(params.get('grade'));
    const teacherFilter = params.get('teacherId');
    const offset = Number(params.get('offset') || 0);
    if (!Number.isSafeInteger(offset) || offset < 0 || offset > 2147483647) fail(400,'Trang danh sách không hợp lệ.');
    const conditions = [scope];
    const args = [...owner];
    if (query) {
      conditions.push("u.login LIKE ? ESCAPE '!'");
      args.push('%'+query.replace(/[!%_]/g,'!$&')+'%');
    }
    if (grades.includes(grade)) { conditions.push('u.grade=?'); args.push(grade); }
    if (teacherFilter && user.isAdmin) {
      if (teacherFilter === 'unassigned') conditions.push('u.teacher_id IS NULL');
      else {
        const teacherId = Number(teacherFilter);
        if (!Number.isSafeInteger(teacherId) || teacherId < 1 || teacherId > 2147483647) fail(400,'Lớp của giáo viên không hợp lệ.');
        conditions.push('u.teacher_id=?');
        args.push(teacherId);
      }
    }
    const rows = await all(`SELECT ${studentProfile},
      (SELECT CAST(COUNT(*) AS INTEGER) FROM attempts a WHERE a.user_id=u.id AND a.result IS NOT NULL) attempts,
      (SELECT AVG(${scoreValue}) FROM attempts a WHERE a.user_id=u.id AND a.result IS NOT NULL AND a.mode='exam') "averageExam",
      (SELECT MAX(a.date) FROM attempts a WHERE a.user_id=u.id AND a.result IS NOT NULL) "lastDate"
      ${classJoin} WHERE ${conditions.join(' AND ')} ORDER BY u.login,u.id LIMIT ? OFFSET ?`,...args,pageSize+1,offset);
    const teachers = user.isAdmin ? await all(`SELECT t.id,t.name,t.class_code "classCode",
      (SELECT CAST(COUNT(*) AS INTEGER) FROM users u WHERE ${learner} AND u.teacher_id=t.id) "studentCount"
      FROM users t WHERE t.role='teacher' AND t.class_code IS NOT NULL ORDER BY t.login,t.id`) : [];
    return {students:rows.slice(0,pageSize),teachers,next:rows.length>pageSize ? offset+pageSize : null};
  }
  if (!record) fail(405,'Phương thức không hợp lệ.');
  const id = Number(record);
  if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) fail(404,'Không tìm thấy học sinh.');
  if (method === 'POST') {
    const fields = [];
    const values = [];
    if (Object.hasOwn(body,'grade')) {
      if (!grades.includes(body.grade)) fail(400,'Hãy chọn lớp 8 hoặc lớp 9.');
      fields.push('grade=?');
      values.push(body.grade);
    }
    if (Object.hasOwn(body,'teacherId')) {
      const {teacherId} = body;
      if (teacherId !== null) {
        if (!user.isAdmin) fail(403,'Học sinh tham gia lớp bằng mã giáo viên.');
        if (!Number.isSafeInteger(teacherId) || teacherId < 1 || teacherId > 2147483647 ||
            !await one("SELECT id FROM users WHERE id=? AND role='teacher' AND class_code IS NOT NULL",teacherId)) fail(400,'Không tìm thấy lớp của giáo viên.');
      }
      fields.push('teacher_id=?');
      values.push(teacherId);
    }
    if (!fields.length) fail(400,'Chưa có thông tin thay đổi.');
    const saved = await one(`UPDATE users AS u SET ${fields.join(',')} WHERE ${scope} AND u.id=? RETURNING id`,...values,...owner,id);
    if (!saved) fail(404,'Không tìm thấy học sinh trong phạm vi quản lý.');
    return {id:saved.id};
  }
  if (method !== 'GET') fail(405,'Phương thức không hợp lệ.');
  const student = await one(`SELECT ${studentProfile} ${classJoin} WHERE ${scope} AND u.id=?`,...owner,id);
  if (!student) fail(404,'Không tìm thấy học sinh trong phạm vi quản lý.');
  return {student,...await learningProgress(id,user.isAdmin ? undefined : user.id)};
}
