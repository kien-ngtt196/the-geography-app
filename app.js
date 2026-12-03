import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { randomBytes, randomUUID, createHash, scrypt, timingSafeEqual } from 'node:crypto';
import { changePassword, hosted, one, run, teacherKey } from './storage.js';
import { fail, gradeAttempt, isRoomQuestion, lessons, safeQuestion, selectQuestions } from './learning.js';
import { cleanAbandonedRooms, roomAction, roomQR } from './rooms.js';
import { pages } from './public/routes.js';
import { chapters } from './content/chapters.js';
import { textbookLessons, textbookLessonTitle } from './content/lesson-index.js';
import { lessonMindmaps } from './content/lesson-mindmaps.js';
import { examPlans } from './content/exam-plans.js';
import { isAdminLogin, learningProgress, recordStudentVisit, studentManagement } from './study-progress.js';
import { classGrade } from './public/school-classes.js';

const derive = promisify(scrypt);
const files = fileURLToPath(new URL('./public/',import.meta.url));
const hash = s => createHash('sha256').update(s).digest('hex');
const month = 30*86400000;
const guestLifetime = 86400000;
const types = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.json':'application/json','.jpg':'image/jpeg','.png':'image/png','.webp':'image/webp','.woff2':'font/woff2','.ttf':'font/ttf'};
const limits = new Map();
const loginFor = name => name.trim().normalize('NFC').toLocaleLowerCase('vi');
const validPassword = password => typeof password === 'string' && password.length<=256;
const displayName = name => typeof name === 'string' ? name.trim().normalize('NFC') : '';

async function passwordHash(password) {
  const salt = randomBytes(16).toString('hex');
  return salt+':'+(await derive(password,salt,64)).toString('hex');
}

async function passwordMatches(password,encoded) {
  const [salt,digest] = (encoded || 'empty:'+ '00'.repeat(64)).split(':');
  const expected = Buffer.from(digest || '','hex');
  const key = await derive(password,salt,64);
  return expected.length===key.length && timingSafeEqual(key,expected) && Boolean(encoded);
}
function configuredAdministrator() {
  if (!process.env.PROVISION_ADMIN) return null;
  try {
    const {name, passwordHash} = JSON.parse(process.env.PROVISION_ADMIN);
    if (typeof name === 'string' && loginFor(name) && name.length <= 64 &&
        typeof passwordHash === 'string' && /^[a-f0-9]{32}:[a-f0-9]{128}$/.test(passwordHash)) {
      return {name:name.trim().normalize('NFC'), login:loginFor(name), passwordHash};
    }
  } catch {}
  console.error('Invalid PROVISION_ADMIN configuration');
  return null;
}
const administrator = configuredAdministrator();
function limit(key, maximum) {
  const previous = limits.get(key);
  const bucket = previous?.until > Date.now() ? previous : {count:0,until:Date.now()+600000};
  limits.set(key,bucket);
  if (++bucket.count > maximum) fail(429,'Có nhiều yêu cầu liên tiếp. Hãy thử lại sau ít phút.');
}
function clientAddress(req) {
  const forwarded = req.headers['x-vercel-forwarded-for'] || req.headers['x-forwarded-for'];
  if (process.env.VERCEL === '1' && typeof forwarded === 'string') {
    const ip = forwarded.split(',')[0].trim();
    if (ip) return ip;
  }
  return req.socket?.remoteAddress || 'unknown';
}
let lastCleanup = 0;
export async function cleanExpired() {
  const now = Date.now();
  for (const [key,entry] of limits) if (entry.until < now) limits.delete(key);
  await cleanAbandonedRooms(now);
  await run('DELETE FROM sessions WHERE expires<?',now);
  await run('DELETE FROM attempts WHERE user_id IS NULL AND date<?',new Date(now-month).toISOString());
  const cutoff = now-60000;
  if (!await one('SELECT 1 FROM users WHERE guest_until<? LIMIT 1',cutoff)) return;
  const guests = 'SELECT id FROM users WHERE guest_until<?';
  const demoRooms = `SELECT code FROM rooms WHERE teacher IN (${guests})`;
  await run(`DELETE FROM responses WHERE code IN (${demoRooms})`,cutoff);
  await run(`DELETE FROM players WHERE code IN (${demoRooms})`,cutoff);
  await run(`DELETE FROM rooms WHERE teacher IN (${guests})`,cutoff);
  await run(`DELETE FROM attempts WHERE user_id IN (${guests})`,cutoff);
  await run(`DELETE FROM sessions WHERE user_id IN (${guests})`,cutoff);
  await run('DELETE FROM users WHERE guest_until<?',cutoff);
}

async function jsonBody(req) {
  if (!req.headers['content-type']?.startsWith('application/json')) fail(415,'Cần gửi dữ liệu JSON.');
  const parts = [];
  let size = 0;
  for await (const part of req) {
    if ((size+=part.length)>64000) fail(413,'Dữ liệu quá lớn.');
    parts.push(part);
  }
  try {
    const value = JSON.parse(Buffer.concat(parts));
    if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  } catch {}
  fail(400,'Dữ liệu gửi lên không hợp lệ.');
}
async function currentUser(id) {
  if (!id) return null;
  const row = await one(`SELECT id,name,login,site_admin,CASE WHEN guest_until IS NULL THEN role ELSE 'guest' END role,
    grade,school_class "className" FROM users WHERE id=? AND (guest_until IS NULL OR guest_until>?)`,id,Date.now());
  if (!row) return null;
  const {login,site_admin,...user} = row;
  if (!classGrade(user.className)) user.className = null;
  if (user.role !== 'guest') user.username = login;
  if (user.role === 'teacher' && (site_admin === 1 || isAdminLogin(login))) user.isAdmin = true;
  return user;
}
async function setSession(res, userId, expires = Date.now()+month, password) {
  const secret = randomBytes(32).toString('hex');
  const token = hash(secret);
  if (password) {
    const lock = hosted ? ' FOR SHARE' : '';
    const created = await run(`INSERT INTO sessions(token,user_id,expires)
      SELECT ?,id,? FROM users WHERE id=? AND password=?${lock}`,token,expires,userId,password);
    if (!created) fail(409,'Mật khẩu vừa thay đổi. Hãy đăng nhập lại.');
  } else await run('INSERT INTO sessions VALUES(?,?,?)',token,userId,expires);
  const secure = process.env.PUBLIC_ORIGIN?.startsWith('https://') || process.env.VERCEL === '1' ? '; Secure' : '';
  res.setHeader('Set-Cookie','atlas='+secret+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+Math.ceil((expires-Date.now())/1000)+secure);
  return token;
}
async function authenticate(path,body) {
  const rawUsername = body.username ?? body.name;
  const username = typeof rawUsername === 'string' ? rawUsername.trim().normalize('NFC') : '';
  const password = body.password;
  if (!username || username.length>64 || !validPassword(password)) fail(400,'Tên đăng nhập hoặc mật khẩu không hợp lệ.');
  const login = loginFor(username);
  if (path.endsWith('/login')) {
    const row = await one('SELECT id,password FROM users WHERE login=? AND guest_until IS NULL',login);
    const provision = !row && login === administrator?.login ? administrator : null;
    if (!await passwordMatches(password,row?.password || provision?.passwordHash)) fail(401,'Tên hoặc mật khẩu chưa đúng.');
    if (row) return row;
    const created = await one(`INSERT INTO users(name,login,password,role,site_admin) VALUES(?,?,?,'teacher',1)
      ON CONFLICT DO NOTHING RETURNING id`,provision.name,provision.login,provision.passwordHash);
    if (created) return {id:created.id,password:provision.passwordHash};
    const concurrent = await one('SELECT id FROM users WHERE login=? AND site_admin=1 AND password=?',login,provision.passwordHash);
    if (concurrent) return {id:concurrent.id,password:provision.passwordHash};
    fail(409,'Tên đăng nhập đã được dùng.');
  }
  if (!['teacher','student'].includes(body.role) || password.length<8) fail(400,'Chọn vai trò và nhập mật khẩu từ 8 ký tự.');
  const teacher = body.role === 'teacher';
  const name = typeof body.displayName === 'string' ? displayName(body.displayName) : teacher ? username : '';
  if (!name || name.length>64) fail(400,'Nhập họ và tên hiển thị từ 1 đến 64 ký tự.');
  const className = teacher ? null : body.className;
  const grade = classGrade(className);
  if (!teacher && !grade) fail(400,'Hãy chọn một lớp từ 8/1 đến 8/7 hoặc 9/1 đến 9/8.');
  if (teacher && !teacherKey) fail(503,'Máy chủ chưa được cấu hình mã đăng ký giáo viên.');
  if (teacher && hash(String(body.teacherKey || '')) !== hash(teacherKey)) fail(403,'Mã đăng ký giáo viên chưa đúng.');
  if (login === administrator?.login) fail(409,'Tên đăng nhập đã được dùng.');
  const encoded = await passwordHash(password);
  const created = await one(`INSERT INTO users(name,login,password,role,school_class,grade,name_search)
    VALUES(?,?,?,?,?,?,?) ON CONFLICT DO NOTHING RETURNING id`,name,login,encoded,body.role,className,grade,loginFor(name));
  if (!created) fail(409,'Tên đăng nhập đã được dùng.');
  return {id:created.id,password:encoded};
}

async function handle(req,res) {
  const url = new URL(req.url,'http://localhost');
  const path = decodeURIComponent(url.pathname), method = req.method;
  res.setHeader('X-Content-Type-Options','nosniff');
  if (!path.startsWith('/api/')) {
    if (method!=='GET' && method!=='HEAD') fail(405,'Phương thức không hợp lệ.');
    const route = path.replace(/\/$/,'') || '/';
    const page = Object.hasOwn(pages,route) ? pages[route] : null;
    const target = resolve(files,page?.file || '.'+path);
    if (!target.startsWith(resolve(files)+sep)) fail(404,'Không tìm thấy.');
    const info = await stat(target).catch(()=>null);
    if (!info?.isFile()) fail(404,'Không tìm thấy tệp.');
    res.setHeader('Content-Type',(types[extname(target)] || 'application/octet-stream') + (/\.(html|css|js|json)$/.test(target)?'; charset=utf-8':''));
    if (method==='HEAD') return res.end();
    return createReadStream(target).on('error',()=>res.destroy()).pipe(res);
  }
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Content-Type','application/json; charset=utf-8');
  const secret = req.headers.cookie?.match(/(?:^|;\s*)atlas=([a-f0-9]{64})(?:;|$)/)?.[1];
  if (process.env.VERCEL === '1' && Date.now() - lastCleanup > 600000) {
    lastCleanup = Date.now();
    try { await cleanExpired(); }
    catch (error) { lastCleanup = 0; throw error; }
  }
  if (method==='GET' && path==='/api/health') {
    await one('SELECT 1');
    return res.end(JSON.stringify({ok:true}));
  }
  let session = secret && await one('SELECT token,user_id FROM sessions WHERE token=? AND expires>?',hash(secret),Date.now());
  const user = await currentUser(session?.user_id);
  const mustLogin = () => { if (!user) fail(401,'Hãy đăng nhập để tiếp tục.'); };
  let body = {};
  let address;
  if (method==='POST') {
    const origin = req.headers.origin;
    if (origin && origin!==process.env.PUBLIC_ORIGIN && new URL(origin).host!==req.headers.host) fail(403,'Nguồn yêu cầu không hợp lệ.');
    body = await jsonBody(req);
    address = clientAddress(req);
    if (!session && path!=='/api/guest-login') {
      limit('session:'+address,480);
      session={token:await setSession(res,null)};
    }
  }
  let output;
  if (method==='GET' && path==='/api/me') output={user};
  else if (method==='POST' && path==='/api/visits') {
    mustLogin();
    if (user.role!=='student') fail(403,'Chỉ ghi lượt truy cập của học sinh.');
    if (typeof body.id!=='string' || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(body.id)) fail(400,'Mã lượt truy cập không hợp lệ.');
    limit('visit:'+user.id,360);
    await recordStudentVisit(user.id,body.id.toLowerCase());
    output={ok:true};
  }
  else if (method==='GET' && path==='/api/catalog') {
    mustLogin();
    const grade = Number(url.searchParams.get('grade'));
    output={lessons:lessons(grade).map(({id,title,summary,questions})=>({
      id,title,summary,count:questions.length,roomCount:questions.filter(isRoomQuestion).length,
      roomTitle:textbookLessonTitle(grade,{id,title})
    })),exams:examPlans(grade).map(({id,title,term,week,note,groups})=>({
      id,title,term,week,note,groups:groups.map(({title,counts})=>({title,count:counts?.reduce((sum,count)=>sum+count,0)}))
    }))};
  } else if (method==='GET' && path==='/api/chapters') {
    mustLogin();
    const grade = Number(url.searchParams.get('grade'));
    if (!Object.hasOwn(chapters,grade)) fail(400,'Hãy chọn lớp 8 hoặc lớp 9.');
    const catalog = new Map(lessons(grade).map(({id,questions})=>[id,{
      practiceCount:questions.length,roomCount:questions.filter(isRoomQuestion).length
    }]));
    const topicIds = grade===8 ? ['g8_l13','g8_l14'] : ['g9_dothi','g9_l21','g9_biendong'];
    const topicCount = chapters[grade].length-topicIds.length;
    output={canHost:user.role==='teacher',chapters:chapters[grade].map((chapter,index)=>({
      id:chapter.id, name:chapter.name, lessons:index<topicCount ? textbookLessons(grade,index).map(({branches,...lesson})=>({
        ...lesson, name:`Bài ${lesson.number}. ${lesson.name}`, branches:lessonMindmaps[grade][lesson.number],
        illustration:{photo:chapter.branches[branches[0]][3].photo,caption:chapter.branches[branches[0]][3].caption},
        ...catalog.get(lesson.id)
      })) : [{
        id:topicIds[index-topicCount], name:chapter.name, page:chapter.pages.split('–')[0],
        branches:chapter.branches.map(([title,keyword,detail])=>[title,detail,keyword]),
        illustration:{photo:chapter.photo,caption:chapter.caption}, ...catalog.get(topicIds[index-topicCount])
      }]
    }))};
  } else if (method==='POST' && path==='/api/guest-login') {
    if (user && user.role !== 'guest') fail(409,'Hãy đăng xuất trước khi mở phiên khách.');
    if (user) output={user};
    else {
      limit('guest:'+address,40);
      const expires = Date.now()+guestLifetime;
      const {id} = await one("INSERT INTO users(name,login,password,role,guest_until) VALUES(?,?,?,'student',?) RETURNING id",
        'Khách','guest-'+randomUUID(),'!',expires);
      await setSession(res,id,expires);
      if (session) await run('DELETE FROM sessions WHERE token=?',session.token);
      output={user:await currentUser(id)};
    }
  } else if (method==='POST' && ['/api/login','/api/register'].includes(path)) {
    limit('auth:'+address,120);
    const {id,password} = await authenticate(path,body);
    await setSession(res,id,undefined,password);
    await run('DELETE FROM sessions WHERE token=?',session.token);
    output={user:await currentUser(id)};
  } else if (method==='POST' && path==='/api/logout') {
    await run('DELETE FROM sessions WHERE token=?',session.token);
    res.setHeader('Set-Cookie','atlas=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax'); output={user:null};
  } else if (method==='POST' && ['/api/account/name','/api/account/password'].includes(path)) {
    mustLogin();
    if (user.role==='guest') fail(403,'Phiên khách không có thông tin tài khoản để thay đổi.');
    if (path.endsWith('/name')) {
      const name = displayName(body.displayName);
      if (!name || name.length>64) fail(400,'Nhập họ và tên hiển thị từ 1 đến 64 ký tự.');
      await run('UPDATE users SET name=?,name_search=? WHERE id=?',name,loginFor(name),user.id);
    } else {
      const {currentPassword,newPassword} = body;
      if (!validPassword(currentPassword) || !currentPassword || !validPassword(newPassword) || newPassword.length<8) {
        fail(400,'Nhập mật khẩu hiện tại và mật khẩu mới từ 8 đến 256 ký tự.');
      }
      if (currentPassword===newPassword) fail(400,'Hãy chọn mật khẩu mới khác mật khẩu hiện tại.');
      limit('change-password:'+user.id,20);
      const account = await one('SELECT password FROM users WHERE id=?',user.id);
      if (!await passwordMatches(currentPassword,account?.password)) fail(403,'Mật khẩu hiện tại chưa đúng.');
      const changed = await changePassword(user.id,account.password,await passwordHash(newPassword),session.token);
      if (!changed) fail(409,'Thông tin đăng nhập vừa thay đổi. Hãy đăng nhập lại.');
    }
    output={user:await currentUser(user.id)};
  } else if (method==='POST' && path==='/api/class') {
    mustLogin();
    if (user.role !== 'student') fail(403,'Chỉ học sinh được chọn lớp.');
    const grade = classGrade(body.className);
    if (!grade) fail(400,'Hãy chọn một lớp hợp lệ.');
    if (user.className) fail(409,'Lớp đã được chọn. Hãy nhờ giáo viên nếu cần đổi lớp.');
    const saved = await run(`UPDATE users SET school_class=?, grade=? WHERE id=?
      AND (school_class IS NULL OR school_class='8/8')`,body.className,grade,user.id);
    if (!saved) fail(409,'Lớp đã được chọn. Hãy nhờ giáo viên nếu cần đổi lớp.');
    output={user:await currentUser(user.id)};
  } else if (method==='GET' && path==='/api/progress') {
    mustLogin();
    output=await learningProgress(user.id);
  } else if (/^\/api\/students(?:\/\d+)?$/.test(path)) {
    output=await studentManagement(user,method,path.split('/')[3],url.searchParams,body);
  } else if (method==='POST' && path==='/api/attempts') {
    if (!['practice','exam'].includes(body.mode)) fail(400,'Chế độ không hợp lệ.');
    if (body.mode==='exam') mustLogin();
    limit('attempt:'+session.token,120);
    const grade = Number(body.grade);
    const lessonId = user && body.mode==='practice' ? body.lessonId : null;
    const paper = body.examPaper ?? 'hk1-midterm';
    const questions = selectQuestions(grade,lessonId,body.mode,!user,paper);
    if (!questions.length) fail(404,'Bài này chưa có câu hỏi.');
    const label = body.mode==='exam' ? examPlans(grade).find(exam=>exam.id===paper)?.title || 'Ôn tập tổng hợp' :
      lessons(grade).find(l=>l.id===lessonId)?.title || (user?'Ôn tập tổng hợp':'Trải nghiệm');
    const id = randomUUID(), expiresAt = body.mode==='exam' ? Date.now()+45*60000 : null;
    await run(`INSERT INTO attempts(id,owner,user_id,grade,mode,lesson,questions,expires,date)
      VALUES(?,?,?,?,?,?,?,?,?)`,id,session.token,user?.id || null,grade,body.mode,label,JSON.stringify(questions),expiresAt,new Date().toISOString());
    output={id,questions:questions.map(safeQuestion),expiresAt,label};
  } else if (method==='POST' && /^\/api\/attempts\/[\w-]+\/submit$/.test(path)) {
    const attempt=await one('SELECT * FROM attempts WHERE id=?',path.split('/')[3]);
    if (!attempt || (attempt.user_id ? attempt.user_id!==user?.id : attempt.owner!==session.token)) fail(404,'Không tìm thấy lượt học.');
    if (attempt.result) output=JSON.parse(attempt.result);
    else {
      if (attempt.expires && Date.now()>Number(attempt.expires)+15000) fail(409,'Đã hết thời gian nộp bài.');
      if (!body.answers || typeof body.answers!=='object' || Array.isArray(body.answers)) fail(400,'Cần gửi câu trả lời.');
      output=gradeAttempt(JSON.parse(attempt.questions),body.answers,attempt.mode);
      const saved = await one('UPDATE attempts SET result=?,submitted_at=? WHERE id=? AND result IS NULL RETURNING result',
        JSON.stringify(output),new Date().toISOString(),attempt.id);
      if (!saved) output=JSON.parse((await one('SELECT result FROM attempts WHERE id=?',attempt.id)).result);
    }
  } else if (path.startsWith('/api/rooms')) {
    if (method==='POST' && path==='/api/rooms' && user?.role === 'guest') limit('guest-room:'+session.token,30);
    output=await roomAction({path,method,body,user,session:session?.token || ''});
  } else if (method==='GET' && path==='/api/qr') {
    const scheme = process.env.VERCEL === '1' ? 'https' : 'http';
    const svg=await roomQR(url.searchParams.get('code') || '',process.env.PUBLIC_ORIGIN || scheme+'://'+req.headers.host);
    res.setHeader('Content-Type','image/svg+xml'); return res.end(svg);
  } else fail(404,'Không tìm thấy chức năng.');
  res.end(JSON.stringify(output));
}
export const handleRequest = (req,res)=>handle(req,res).catch(error=>{
  if (!error.status) console.error('Request failed:',error.code || error.name);
  res.writeHead(error.status || 500,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
  res.end(JSON.stringify({error:error.status?error.message:'Máy chủ chưa xử lý được yêu cầu.'}));
});
