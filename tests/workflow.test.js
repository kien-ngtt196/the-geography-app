import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { createServer } from 'node:http';
import { scryptSync } from 'node:crypto';
import { Readable } from 'node:stream';
import { lessons, fraction, selectQuestions, safeQuestion, gradeAttempt } from '../learning.js';
import { examPlans } from '../content/exam-plans.js';
import { placeMedia } from '../public/map-place-media.js';

test('Đề giữa kì I lớp 9 khớp thứ tự, phạm vi và điểm phần khách quan', () => {
  const questions = selectQuestions(9,null,'exam',false,'midterm1');
  const types = questions.map(q=>q.type);
  assert.deepEqual(types,[...Array(8).fill('choice'),'boolean','boolean','short','short']);
  assert.equal(questions[1].prompt,'Cơ cấu dân số theo nhóm tuổi của nước ta có xu hướng');
  assert.equal(questions[8].prompt,'Cho đoạn tư liệu:');
  assert.match(questions[8].context,/có nhiều chính sách phát triển, thị trường tiêu thụ ngày càng mở rộng\./);
  assert.match(questions[8].options[1],/^B\. Nước ta có cơ cấu cây trồng, vật nuôi đa dạng/);
  assert.deepEqual(new Set(questions.map(q=>q.lessonId)),new Set(['g9_l1','g9_l2','g9_l3','g9_l5']));
  assert.deepEqual(questions.slice(0,8).map(q=>q.answer[0]),['B','B','D','A','B','D','C','B']);
  assert.deepEqual(questions.slice(8,10).map(q=>q.answer),[['Đ','S','S','Đ'],['Đ','Đ','S','Đ']]);
  assert.equal(fraction(questions[10],'309'),1);
  assert.equal(fraction(questions[11],'19.0'),1);
  assert.equal(fraction(questions[11],'18,9'),1);
  assert.ok(questions.every(q=>!('acceptedAnswers' in safeQuestion(q))));
  const allRight = Object.fromEntries(questions.map(q=>[q.id,q.answer]));
  assert.equal(gradeAttempt(questions,allRight,'exam').objectiveScore,7);
  const oneStatement = {[questions[8].id]:['Đ','','','']};
  assert.equal(gradeAttempt(questions,oneStatement,'exam').objectiveScore,0.25);
  assert.throws(()=>selectQuestions(8,null,'exam',false,'midterm1'));
  assert.ok(selectQuestions(8,null,'exam',false).filter(q=>q.type==='boolean').every(q=>q.answer.length===4));
});

test('Câu trả lời ngắn công bố đơn vị và chấm phần số', () => {
  const bank = [8,9].flatMap(grade=>lessons(grade).flatMap(lesson=>lesson.questions));
  const midterm = selectQuestions(9,null,'exam',false,'midterm1');
  const questions = [...bank,...midterm].filter(question=>question.type==='short' && !question.reviewOnly);
  for (const question of questions) assert.ok(safeQuestion(question).numberFields?.length,question.id);
  const angle = questions.find(question=>question.id==='g8_l1_sa_1');
  assert.deepEqual(safeQuestion(angle).numberFields.map(field=>field.unit),['°','′']);
  assert.equal(fraction(angle,['14','49']),1);
  assert.equal(fraction(angle,['14','']),0);
  assert.equal(fraction(angle,'14°49′'),1);
  const percent = midterm.find(question=>question.id==='hk1_9_III_2');
  assert.equal(safeQuestion(percent).numberFields[0].unit,'%');
  assert.equal(fraction(percent,'19,0'),1);
});

test('Đề theo phụ lục đủ ba dạng và chỉ lấy câu từ các bài trước mốc kiểm tra', () => {
  const sections = ['choice','boolean','short'];
  const coveredLessons = {
    8:[[1,2,3,4,5],[1,2,3,4,5,6,7,8],[9,10],[9,10,11,12,14]],
    9:[[1,2,3,4,5,6],[1,2,3,4,5,6,7,8,9,10,11,12],[13,14,15,16,17],[13,14,15,16,17,18,19,20,21]]
  };
  for (const grade of [8,9]) {
    const sourceQuestions = new Map(lessons(grade).flatMap(lesson=>lesson.questions).map(q=>[q.id,q]));
    const plans = examPlans(grade).slice(0,4);
    assert.deepEqual(plans.map(exam=>exam.week),[9,18,26,35]);
    for (const [index,plan] of plans.entries()) {
      const allowed=coveredLessons[grade][index].map(number=>'g'+grade+'_l'+number);
      assert.deepEqual(plan.groups.flatMap(group=>group.lessonIds),allowed);
      for (let pass=0;pass<4;pass++) {
        const questions = selectQuestions(grade,null,'exam',false,plan.id);
        assert.deepEqual(questions.map(q=>q.type),[...Array(8).fill('choice'),'boolean','boolean','short','short']);
        assert.equal(new Set(questions.map(q=>q.id)).size,12);
        for (const q of questions) {
          assert.ok(allowed.includes(q.lessonId),q.id);
          const {lessonId,...original} = q;
          assert.deepEqual(original,sourceQuestions.get(q.id));
          if (grade===8 && index===2 && q.lessonId==='g8_l10') assert.match(q.id,/^g8_l10_(mcq_[1-5]|tf_[12])$/);
        }
        for (const group of plan.groups) assert.deepEqual(
          sections.map(type=>questions.filter(q=>q.type===type && group.lessonIds.includes(q.lessonId)).length),group.counts);
      }
    }
  }
  assert.throws(()=>selectQuestions(9,null,'exam',false,'khong-co-de'),{status:400});
});

test('Ngân hàng giữ nguồn, dạng câu và tư liệu gốc', () => {
  for (const [grade,count] of [[8,340],[9,460]]) {
    const questions = lessons(grade).flatMap(lesson=>lesson.questions);
    assert.equal(questions.length,count);
    assert.equal(new Set(questions.map(q=>q.source)).size,count);
    assert.ok(questions.every(q=>q.source.startsWith(`DOCX Địa lí ${grade},`)));
  }
  const book8 = lessons(8).flatMap(l=>l.questions);
  assert.equal(book8.find(q=>q.id==='g8_l5_mcq_1').media,'/media/bieu-do-khi-hau.jpg');
  assert.match(book8.find(q=>q.id==='g8_l1_sa_5').afterTable,/Biết diện tích cả nước/);
  const book9 = lessons(9).flatMap(l=>l.questions);
  assert.match(book9.find(q=>q.id==='g9_l4_mcq_1').tableCaption,/nghìn đồng\/người\/tháng/);
  assert.equal(book9.find(q=>q.id==='g9_l2_tf_5').media,'/media/ban-do-dan-so.jpg');
  assert.equal(book9.find(q=>q.id==='g9_l5_tf_3').table,undefined);
  assert.equal(book9.find(q=>q.id==='g9_l5_tf_3').media,'/media/dien-tich-cay-an-qua.jpg');
  const formula = book9.find(q=>q.id==='g9_l1_sa_10');
  const other = book9.find(q=>q.id==='g9_l1_mcq_1');
  assert.match(formula.prompt,/^Viết công thức.*phải chuyển đổi như thế nào\?$/);
  assert.equal(formula.numberFields,undefined);
  assert.ok(!('answer' in safeQuestion(formula)));
  const result = gradeAttempt([formula,other],{[other.id]:other.answer},'practice');
  assert.equal(result.score,10);
  assert.equal(result.items[0].correct,null);
});

test('Học thử, đăng ký, luyện tập, thi thử và chơi theo đội', async t => {
  delete process.env.DATABASE_URL;
  delete process.env.POSTGRES_URL;
  delete process.env.VERCEL;
  if (process.env.ATLAS_TEST_DATABASE_URL) process.env.DATABASE_URL = process.env.ATLAS_TEST_DATABASE_URL;
  process.env.DATA_DIR = mkdtempSync(join(tmpdir(),'atlat-test-'));
  process.env.PORT = '0';
  process.env.HOST = '127.0.0.1';
  process.env.TEACHER_KEY = 'local-test-only';
  process.env.ADMIN_LOGINS = 'Quản trị thử';
  const provisionedName = 'Quản trị độc lập thử';
  const provisionedPassword = 'local-admin-test-password';
  const adminSalt = 'a'.repeat(32);
  process.env.PROVISION_ADMIN = JSON.stringify({name:provisionedName,
    passwordHash:adminSalt+':'+scryptSync(provisionedPassword,adminSalt,64).toString('hex')});
  const {server} = await import('../server.js');
  if (!server.listening) await once(server,'listening');
  t.after(()=>new Promise(resolve=>server.close(resolve)));
  const base = 'http://127.0.0.1:'+server.address().port;
  assert.deepEqual(await (await fetch(base+'/api/health')).json(),{ok:true});
  await t.test('Đăng ký qua Vercel khi yêu cầu không có socket', async () => {
    const {default:atlas} = await import('../api/atlas.js');
    const body = {name:'Giáo viên Vercel',password:'local-test-password',role:'teacher',teacherKey:process.env.TEACHER_KEY};
    const req = Object.assign(Readable.from([Buffer.from(JSON.stringify(body))]),{
      method:'POST',url:'/api/atlas?atlasPath=register',
      headers:{'content-type':'application/json','x-vercel-forwarded-for':'192.0.2.1'}
    });
    const headers = new Map();
    let status = 200, result;
    const res = {
      setHeader:(name,value)=>headers.set(name,value),
      writeHead:code=>{ status = code; },
      end:value=>{ result = JSON.parse(value); }
    };
    process.env.VERCEL = '1';
    try {
      await atlas(req,res);
      assert.equal(status,200);
      assert.equal(result.user?.role,'teacher');
      assert.match(headers.get('Set-Cookie'),/; Secure$/);
    } finally {
      delete process.env.VERCEL;
    }
  });
  const home = await (await fetch(base+'/')).text();
  assert.match(home,/href="\/ban-do"/);
  assert.match(home,/Khám phá sắc màu <em>Địa lí Việt Nam<\/em>/);
  assert.doesNotMatch(home,/id="geomap"|id="activity"|id="study-grid"/);
  const mapPage = await (await fetch(base+'/ban-do')).text();
  assert.match(mapPage,/id="atlas-frame"/);
  assert.match(mapPage,/class="loading-ring"/);
  assert.doesNotMatch(mapPage,/id="atlas-(search|back|next)"|Trang chủ/);
  assert.doesNotMatch(await (await fetch(base+'/ban-do-3d')).text(),/Trang chủ/);
  assert.doesNotMatch(await (await fetch(base+'/quan-ly-hoc-sinh')).text(),/Trang chủ/);
  for (const n of [2,7,8,9,10,13,14,15,16,17,18,19,20,21,22,23,24,25,26,
    'hanh-chinh-day-du','mien-tu-nhien-day-du','bien-dao-day-du']) {
    const image = await fetch(base+'/atlas/editions/2025/'+n+'.webp',{method:'HEAD'});
    assert.equal(image.status,200);
    assert.equal(image.headers.get('content-type'),'image/webp');
  }
  for (const path of ['/hoc-tap','/tom-tat?grade=8','/bai-hoc?grade=9','/phong-hoc?room=123456','/luyen-tap?grade=8','/thi-thu?grade=9','/so-hoc-tap','/quan-ly-hoc-sinh','/tai-khoan']) {
    const response = await fetch(base+path);
    assert.equal(response.status,200,path);
    assert.match(await response.text(),/id="workspace"/,path);
  }
  assert.equal((await fetch(base+'/trang-khong-ton-tai')).status,404);
  function browser() {
    let cookie='';
    return async (path,data,status=200)=>{
      const r=await fetch(base+'/api/'+path,{method:data ? 'POST':'GET',
        headers:{cookie,'Content-Type':'application/json'},body:data ? JSON.stringify(data):undefined});
      const fresh=r.headers.get('set-cookie');
      if(fresh) cookie=fresh.split(';')[0];
      const payload=r.headers.get('content-type').includes('json') ? await r.json() : await r.text();
      assert.equal(r.status,status,path+' '+(payload.error || ''));
      return payload;
    };
  }
  const guest=browser(),teacher=browser(),student=browser(),stranger=browser(),student8=browser();
  const sample=await guest('attempts',{grade:8,mode:'practice'});
  assert.equal(sample.questions.length,3);
  assert.deepEqual(new Set(sample.questions.map(q=>q.type)),new Set(['choice','short','boolean']));
  assert.ok(sample.questions.every(q=>!('answer' in q) && !('explanation' in q)));
  await guest('attempts',{grade:8,mode:'exam'},401);
  await guest('attempts/'+sample.id+'/submit',{answers:{}});
  await stranger('attempts/'+sample.id+'/submit',{answers:{}},404);
  const {user} = await teacher('register',{name:'Giáo viên thử',password:'example123',role:'teacher',teacherKey:process.env.TEACHER_KEY});
  await guest('catalog?grade=8',undefined,401);
  await stranger('register',{username:'invalid',displayName:'Học sinh',password:'example123',role:'student',className:'9/9'},400);
  await stranger('register',{username:'invalid',password:'example123',role:'student',className:'9/1'},400);
  const registered = await student('register',{username:'trial9',displayName:'Học sinh thử',password:'example123',role:'student',className:'9/1'});
  assert.equal(registered.user.name,'Học sinh thử');
  assert.equal(registered.user.username,'trial9');
  const student8Profile = {username:'trial8',displayName:'Học sinh lớp 8',password:'example123',role:'student'};
  await student8('register',{...student8Profile,className:'8/8'},400);
  await student8('register',{...student8Profile,className:'8/7'});
  assert.equal((await student8('me')).user.grade,8);
  await guest('chapters?grade=8',undefined,401);
  await teacher('chapters?grade=7',undefined,400);
  for (const [grade,reader,chapterCount] of [[8,student8,4],[9,student,3]]) {
    const {chapters} = await reader('chapters?grade='+grade);
    assert.equal(chapters.filter(chapter=>chapter.name.startsWith('Chương ')).length,chapterCount);
    assert.equal(chapters.length,6);
    assert.deepEqual((await teacher('chapters?grade='+grade)).chapters,chapters);
    assert.deepEqual((await (grade===8 ? student : student8)('chapters?grade='+grade)).chapters,chapters);
    const leaves = chapters.flatMap(ch=>ch.lessons);
    const count = grade===8 ? 12 : 21;
    assert.deepEqual(leaves.filter(lesson=>lesson.number).map(lesson=>lesson.number),Array.from({length:count},(_,i)=>i+1));
    assert.equal(leaves.length,count+(grade===8 ? 2 : 3));
    assert.equal(new Set(leaves.map(lesson=>JSON.stringify(lesson.branches))).size,leaves.length);
    assert.ok(leaves.every(lesson=>lesson.branches.length>=3 && lesson.branches.every(([heading,detail])=>heading && detail) && placeMedia[lesson.illustration.photo]));
    if (grade===9) {
      const services = leaves.find(lesson=>lesson.number===10);
      assert.equal(services.name,'Bài 10. Dịch vụ');
      assert.equal(services.page,152);
      assert.equal(services.practiceCount,0);
      assert.equal(leaves.find(lesson=>lesson.number===11).id,'g9_l10');
    }
    for (const {illustration:{photo,caption}} of leaves) {
      assert.ok(caption);
      const [file] = placeMedia[photo];
      assert.ok(existsSync(new URL('../public/atlas/places/'+file+'.webp',import.meta.url)));
    }
  }
  const administration = JSON.parse(readFileSync(new URL('../public/atlas/provinces.json',import.meta.url)));
  for (const count of [34,63]) {
    assert.equal(new Set(administration[count].map(p=>p.name)).size,count);
    assert.ok(administration[count].every(p=>p.path.startsWith('M') && p.coordinates.length === 2));
  }
  assert.equal(administration[34].find(p=>p.name === 'Đồng Nai').kind,'Thành phố');
  assert.equal(administration[63].find(p=>p.name === 'Đồng Nai').kind,'Tỉnh');
  assert.ok((await student8('catalog?grade=9')).lessons.length);
  const crossGradePractice = await student8('attempts',{grade:9,mode:'practice',lessonId:'g9_l5'});
  await student8('attempts/'+crossGradePractice.id+'/submit',{answers:{}});
  const crossGradeExam = await student8('attempts',{grade:8,mode:'exam'});
  await student8('attempts/'+crossGradeExam.id+'/submit',{answers:{}});
  const crossGradeProgress = await student8('progress');
  assert.deepEqual(new Set(crossGradeProgress.attempts.map(a=>a.grade)),new Set([8,9]));
  assert.ok(crossGradeProgress.progress.every(row=>row.reviewed===0));
  await student8('class',{className:'9/2'},409);
  const midterm=await student('attempts',{grade:9,mode:'exam',examPaper:'midterm1'});
  assert.equal(midterm.questions[0].id,'hk1_9_I_1');
  assert.ok(midterm.questions.every(q=>!('answer' in q) && !('acceptedAnswers' in q)));
  await student('attempts',{grade:8,mode:'exam',examPaper:'midterm1'},400);
  const test=await student('attempts',{grade:9,mode:'exam'});
  assert.equal(test.questions.length,12);
  assert.equal(test.label,'Giữa học kì I');
  const pool=new Map(lessons(9).flatMap(l=>l.questions).map(q=>[q.id,q.answer]));
  const answers=Object.fromEntries(test.questions.map(q=>[q.id,pool.get(q.id)]));
  const marked=await student('attempts/'+test.id+'/submit',{answers});
  assert.equal(marked.score,10);
  assert.deepEqual(marked,await student('attempts/'+test.id+'/submit',{answers:{}}));
  const practice=await student('attempts',{grade:9,lessonId:'g9_l5',mode:'practice'});
  await student('attempts/'+practice.id+'/submit',{answers:{}});
  assert.equal((await student('progress')).recommendation.id,'g9_l5');
  assert.equal((await teacher('students?className=9%2F1')).students.find(s=>s.name==='Học sinh thử').attempts,2);
  await student('logout',{});
  await student('login',{username:'TRIAL9',password:'example123'});
  assert.equal((await student('progress')).attempts.length,2);
  await t.test('Mọi giáo viên quản lý các lớp cố định và học sinh cũ giữ bài đã làm',async ()=>{
    const id = registered.user.id;
    const otherTeacher = browser(), admin = browser(), demo = browser();
    const second = await otherTeacher('register',{name:'Giáo viên lớp khác',password:'example123',role:'teacher',teacherKey:process.env.TEACHER_KEY});
    const adminUser = await admin('register',{name:'Quản trị thử',password:'example123',role:'teacher',teacherKey:process.env.TEACHER_KEY});
    assert.equal(adminUser.user.isAdmin,true);
    const standalone = browser();
    await standalone('register',{username:provisionedName,displayName:'Học sinh',password:'example123',role:'student',className:'9/1'},409);
    await standalone('login',{name:provisionedName,password:'invalid-password'},401);
    const {user:standaloneUser} = await standalone('login',{name:provisionedName,password:provisionedPassword});
    assert.equal(standaloneUser.isAdmin,true);
    assert.equal(standaloneUser.className,null);
    const standaloneRoster = await standalone('students');
    assert.ok(standaloneRoster.students.some(s=>s.id===id));
    assert.ok(!standaloneRoster.teachers.some(s=>s.name===standaloneUser.name));
    await standalone('students/'+id,{className:'9/9'},400);
    await standalone('logout',{});
    assert.deepEqual((await standalone('login',{name:provisionedName,password:provisionedPassword})).user,standaloneUser);
    await demo('guest-login',{});
    await stranger('students',undefined,401);
    await demo('students',undefined,403);
    await student('students',undefined,403);
    await student('students/'+id,{className:'8/1'},403);
    const school = await otherTeacher('students');
    assert.equal(school.classes.length,15);
    assert.ok(!school.classes.some(item=>item.name==='8/8'));
    assert.equal(school.classes.find(item=>item.name==='8/7').studentCount,1);
    assert.equal(school.classes.find(item=>item.name==='9/1').studentCount,1);
    assert.equal(school.classes.find(item=>item.name==='9/8').studentCount,0);
    assert.equal(school.students.length,2);
    assert.equal((await otherTeacher('students/'+id)).student.className,'9/1');
    const matching = await teacher('students?className=9%2F1&q='+encodeURIComponent('HỌC SINH THỬ'));
    assert.deepEqual(matching.students.map(s=>s.id),[id]);
    assert.equal(matching.students[0].averageExam,10);
    const visit = {id:'0f8fad5b-d9cb-469f-a165-70867728950e'};
    await stranger('visits',visit,401);
    await demo('visits',visit,403);
    await student('visits',{id:'bad-id'},400);
    await student('visits',visit);
    await student('visits',visit);
    await student8('visits',visit);
    const classReport = await teacher('students?className=9%2F1&days=7');
    assert.equal(classReport.activity.series.length,7);
    assert.deepEqual(classReport.activity.totals,{visits:1,practice:1,exams:1});
    assert.equal(classReport.students[0].visits,1);
    assert.equal(classReport.students[0].periodAttempts,2);
    const filtered = await teacher('students?className=9%2F1&days=7&q=no-match');
    assert.equal(filtered.students.length,0);
    assert.deepEqual(filtered.activity,classReport.activity);
    const empty = await teacher('students?className=9%2F8&days=90');
    assert.equal(empty.activity.series.length,90);
    assert.deepEqual(empty.activity.totals,{visits:0,practice:0,exams:0});
    assert.deepEqual((await teacher('students/'+id+'?days=7')).activity,classReport.activity);
    const individual = await teacher('students/'+id);
    const own = await student('progress');
    assert.deepEqual(individual.attempts,own.attempts);
    assert.deepEqual(individual.progress,own.progress);
    assert.equal(own.progress.find(row=>row.grade===9).exams,1);
    assert.equal(own.attempts.find(row=>row.mode==='exam').objectiveScore,7);
    await teacher('students/'+id,{className:null},400);
    const global = await admin('students');
    assert.ok(global.students.some(s=>s.id===id));
    assert.deepEqual(global.teachers.find(s=>s.username===second.user.username),{
      name:second.user.name,username:second.user.username
    });
    assert.deepEqual(school.teachers,[]);
    assert.deepEqual((await otherTeacher('students?className=9%2F1&q=trial9')).students.map(s=>s.id),[id]);
    await admin('students?className=abc',undefined,400);
    assert.ok(!global.students.some(s=>s.name==='Khách'));
    await otherTeacher('students/'+id,{className:'8/1'});
    assert.equal((await teacher('students/'+id)).student.grade,8);
    assert.equal((await teacher('students?className=9%2F1')).students.length,0);
    await admin('students/'+id,{className:null});
    await otherTeacher('students/'+id,undefined,404);
    assert.equal((await admin('students/'+id)).student.className,null);
    assert.ok((await admin('students?className=unassigned')).students.some(s=>s.id===id));
    assert.equal((await student('class',{className:'9/1'})).user.className,'9/1');
    assert.equal((await student('me')).user.grade,9);
    assert.deepEqual((await student('progress')).attempts,own.attempts);
    await demo('logout',{});
  });
  await student('rooms',{grade:8,teamMode:false},403);
  await teacher('rooms',{grade:9,teamMode:true},400);
  await teacher('rooms',{grade:9,lessonId:'g8_l1',teamMode:true},404);
  await teacher('rooms',{grade:9,lessonId:'g9_dichvu',teamMode:true},400);
  const {code}=await teacher('rooms',{grade:9,lessonId:'g9_l1',teamMode:true});
  const room='rooms/'+code;
  assert.ok((await teacher(room)).lessonTitle);
  await student8(room+'/join',{name:'Học sinh lớp 8',team:'Sen'});
  assert.equal((await student8(room)).joined,true);
  assert.match(await teacher('qr?code='+code),/<svg/);
  const {default:atlas} = await import('../api/atlas.js');
  const rewritten = createServer(atlas).listen(0,'127.0.0.1');
  await once(rewritten,'listening');
  try {
    const apiBase = 'http://127.0.0.1:'+rewritten.address().port+'/api/atlas?atlasPath=';
    assert.deepEqual(await (await fetch(apiBase+'health')).json(),{ok:true});
    const invite = await fetch(apiBase+'qr&code='+code);
    assert.equal(invite.status,200);
    assert.match(await invite.text(),/<svg/);
  } finally {
    await new Promise(resolve=>rewritten.close(resolve));
  }
  await guest(room+'/join',{name:'Lan',team:'Sen'});
  await student(room+'/join',{name:'Minh',team:'Sen'});
  assert.equal((await guest(room)).joined,true);
  await guest(room+'/next',{},403);
  await teacher(room+'/next',{});
  const {one,run} = await import('../storage.js');
  const levels=new Set();
  let total = 0;
  for(let i=0;i<10;i++){
    const {question:q, durationMs, remainingMs}=await guest(room);
    const {question:projected}=await teacher(room);
    assert.equal(q.id,projected.id);
    assert.equal(projected.lessonId,'g9_l1');
    assert.ok(projected.prompt && !('answer' in projected));
    assert.ok(!['prompt','context','table','media','options','answer'].some(key=>key in q));
    assert.ok(durationMs >= 15000 && remainingMs > 0 && remainingMs <= durationMs);
    levels.add(projected.level);
    const answer = q.type === 'choice' ? projected.options.indexOf(pool.get(q.id)) : pool.get(q.id);
    if (q.type === 'choice') assert.equal(q.optionCount,4);
    const reply={answer,questionId:q.id};
    await guest(room+'/answer',reply);
    await guest(room+'/answer',reply);
    const {points}=await guest(room);
    assert.ok(points >= 500 && points <= 1000);
    total += points;
    if (i === 0) {
      await run('UPDATE rooms SET question_started=? WHERE code=?',Date.now()-durationMs/2,code);
      await student(room+'/answer',reply);
      const slower = await student(room);
      assert.ok(slower.points >= 700 && slower.points < points);
      await run('UPDATE rooms SET question_started=? WHERE code=?',Date.now()-durationMs-5,code);
      await guest(room+'/answer',reply,409);
      const synced = await Promise.all([teacher(room), guest(room)]);
      assert.ok(synced.every(state=>state.index===1));
      assert.equal(synced[0].deadline,synced[1].deadline);
      await teacher(room+'/next',{index:0});
      assert.equal((await guest(room)).index,1);
    } else if (i === 9) {
      await run('UPDATE rooms SET question_started=? WHERE code=?',Date.now()-durationMs-5,code);
    } else await teacher(room+'/next',{index:i});
  }
  assert.equal(levels.size,3);
  const final=await teacher(room);
  assert.equal(final.state,'ended');
  assert.equal(final.players[0].score,total);
  assert.deepEqual(final.stats[0],{prompt:final.stats[0].prompt,right:2,wrong:0,skipped:1});
  assert.ok(final.stats.slice(1).every(s=>s.right===1 && s.wrong===0 && s.skipped===2));
  assert.equal((await stranger(room)).players.length,0);
  await t.test('Dọn phòng bỏ dở, giữ phòng còn hoạt động và phòng đã hoàn thành', async () => {
    const old = Date.now()-31*60000;
    const create = async () => (await teacher('rooms',{grade:8,lessonId:'g8_l1'})).code;
    const [waiting,abandoned,active] = await Promise.all([create(),create(),create()]);
    const playing = 'rooms/'+abandoned;
    await guest(playing+'/join',{name:'Người chơi kiểm tra dọn phòng'});
    await teacher(playing+'/next',{index:-1});
    const {question} = await guest(playing);
    await guest(playing+'/answer',{questionId:question.id,answer:''});
    assert.ok(await one('SELECT 1 FROM responses WHERE code=?',abandoned));
    await run('UPDATE rooms SET created=?,question_started=?,last_active=? WHERE code=?',old,old,old,abandoned);
    await run('UPDATE rooms SET created=? WHERE code IN (?,?,?)',old,waiting,active,code);
    await run('UPDATE rooms SET last_active=? WHERE code=?',old,code);
    // A host in the room renews the heartbeat before the idle deadline.
    await run('UPDATE rooms SET last_active=? WHERE code=?',Date.now()-120000,active);
    await teacher('rooms/'+active);
    assert.ok(Number((await one('SELECT last_active FROM rooms WHERE code=?',active)).last_active)>Date.now()-60000);
    await stranger('rooms/'+waiting,undefined,404);
    await stranger('qr?code='+waiting,undefined,404);
    await teacher(playing,undefined,404);
    const {cleanExpired} = await import('../app.js');
    await cleanExpired();
    await cleanExpired();
    for (const table of ['rooms','players','responses']) {
      assert.equal(await one('SELECT 1 FROM '+table+' WHERE code IN (?,?)',waiting,abandoned),undefined);
    }
    assert.equal((await teacher('rooms/'+active)).state,'lobby');
    assert.deepEqual((await teacher(room)).stats,final.stats);
  });
  await t.test('Khách dùng thử cả hai khối, tạo phòng riêng và chỉ xem dữ liệu của phiên', async () => {
    const demo = browser(), other = browser();
    const {user:demoUser} = await demo('guest-login',{});
    const {user:otherUser} = await other('guest-login',{});
    assert.equal(demoUser.role,'guest');
    assert.notEqual(demoUser.id,otherUser.id);
    assert.deepEqual((await demo('guest-login',{})).user,demoUser);
    await student('guest-login',{},409);
    await demo('class',{className:'8/1'},403);
    await demo(room+'/next',{},403);
    for (const grade of [8,9]) {
      assert.ok((await demo('catalog?grade='+grade)).lessons.length);
      assert.ok((await demo('chapters?grade='+grade)).chapters.length);
      const assessment = await demo('attempts',{grade,mode:'exam',examPaper:'hk2-final'});
      assert.equal(assessment.questions.length,12);
      assert.equal(assessment.label,'Cuối học kì II');
      await other('attempts/'+assessment.id+'/submit',{answers:{}},404);
      await demo('attempts/'+assessment.id+'/submit',{answers:{}});
    }
    const demoProgress = await demo('progress');
    assert.deepEqual(new Set(demoProgress.attempts.map(a=>a.grade)),new Set([8,9]));
    assert.ok(demoProgress.attempts.every(a=>a.lesson==='Cuối học kì II'));
    assert.deepEqual((await other('progress')).attempts,[]);
    const demoRoom = 'rooms/'+(await demo('rooms',{grade:8,lessonId:'g8_l1',teamMode:true})).code;
    assert.equal((await demo(demoRoom)).host,true);
    assert.equal((await other(demoRoom)).host,false);
    await other(demoRoom+'/join',{name:'Khách thử',team:'Sen'});
    await other(demoRoom+'/next',{},403);
    await demo(demoRoom+'/next',{index:-1});
    const {question} = await other(demoRoom);
    await other(demoRoom+'/answer',{questionId:question.id,answer:''});
    await run('UPDATE users SET guest_until=? WHERE id=?',Date.now()-120000,demoUser.id);
    const {cleanExpired} = await import('../app.js');
    await cleanExpired();
    await demo('progress',undefined,401);
    await other(demoRoom,undefined,404);
    assert.equal((await teacher(room)).state,'ended');
    await other('logout',{});
    assert.equal((await other('me')).user,null);
  });
  await t.test('Tự đổi tên và mật khẩu cho cả ba vai trò, giữ lịch sử và quyền cũ',async ()=>{
    const visitor=browser(), demo=browser(), admin=browser();
    const rename = 'account/name', change = 'account/password';
    const newPassword = 'mật-khẩu-mới-123';
    const payload = {currentPassword:'example123',newPassword};
    await visitor(rename,{displayName:'Không đăng nhập'},401);
    await visitor(change,payload,401);
    await demo('guest-login',{});
    await demo(rename,{displayName:'Không có tài khoản'},403);
    await demo(change,payload,403);
    await admin('login',{username:provisionedName,password:provisionedPassword});
    const history = await student('progress');
    for (const [account,previousPassword,newName] of [
      [student,'example123','Học sinh đổi tên'],[teacher,'example123','Giáo viên đổi tên'],[admin,provisionedPassword,'Quản trị đổi tên']
    ]) {
      const {user:before} = await account('me');
      const otherDevice=browser();
      await otherDevice('login',{username:before.username,password:previousPassword});
      await account(rename,{displayName:'   '},400);
      assert.deepEqual((await account(rename,{displayName:'  '+newName+'  '})).user,{...before,name:newName});
      await account(change,{currentPassword:'wrong-password',newPassword},403);
      await account(change,{currentPassword:previousPassword,newPassword:'short'},400);
      await account(change,{currentPassword:previousPassword,newPassword:previousPassword},400);
      const changed = await account(change,{currentPassword:previousPassword,newPassword});
      assert.deepEqual(changed.user,{...before,name:newName});
      assert.deepEqual((await account('me')).user,changed.user);
      assert.equal((await otherDevice('me')).user,null);
      await otherDevice('login',{username:before.username,password:previousPassword},401);
      assert.deepEqual((await otherDevice('login',{username:before.username,password:newPassword})).user,changed.user);
    }
    assert.deepEqual(await student('progress'),history);
    assert.deepEqual((await teacher('students?q='+encodeURIComponent('HỌC SINH ĐỔI TÊN'))).students.map(record=>record.id),[registered.user.id]);
    assert.ok((await admin('me')).user.isAdmin);
    assert.ok((await admin('students')).teachers.some(record=>record.name==='Giáo viên đổi tên' && record.username===user.username));
  });
  await t.test('Ưu tiên hiển thị học sinh đủ cả hai cột điểm lên đầu danh sách', async () => {
    const enroll = async (username, displayName) => {
      const client = browser();
      const {user:profile} = await client('register',{username,displayName,password:'example123',role:'student',className:'9/2'});
      return {client, id:profile.id};
    };
    const an = await enroll('an_inactive','An chưa học');
    const binh = await enroll('binh_visit','Bình chỉ mở trang');
    const chi = await enroll('chi_exam','Chi chỉ thi thử');
    const dung = await enroll('dung_zero','Dũng luyện tập 0 điểm');
    const giang = await enroll('giang_low','Giang luyện tập khá');
    const ha = await enroll('ha_high','Hà luyện tập giỏi');
    const khanh = await enroll('khanh_both','Khánh đủ hai cột');

    await binh.client('visits',{id:'1f8fad5b-d9cb-469f-a165-70867728950e'});

    const chiExam = await chi.client('attempts',{grade:9,mode:'exam'});
    const chiAnswers = Object.fromEntries(chiExam.questions.map(q=>[q.id,pool.get(q.id)]));
    await chi.client('attempts/'+chiExam.id+'/submit',{answers:chiAnswers});

    const dungPractice = await dung.client('attempts',{grade:9,lessonId:'g9_l1',mode:'practice'});
    await dung.client('attempts/'+dungPractice.id+'/submit',{answers:{}});

    const giangPractice = await giang.client('attempts',{grade:9,lessonId:'g9_l2',mode:'practice'});
    const giangHalf = Math.ceil(giangPractice.questions.length / 2);
    const giangAnswers = Object.fromEntries(giangPractice.questions.slice(0,giangHalf).map(q=>[q.id,pool.get(q.id)]));
    await giang.client('attempts/'+giangPractice.id+'/submit',{answers:giangAnswers});

    const haPractice = await ha.client('attempts',{grade:9,lessonId:'g9_l2',mode:'practice'});
    const haAnswers = Object.fromEntries(haPractice.questions.map(q=>[q.id,pool.get(q.id)]));
    await ha.client('attempts/'+haPractice.id+'/submit',{answers:haAnswers});

    const khanhPractice = await khanh.client('attempts',{grade:9,lessonId:'g9_l2',mode:'practice'});
    const khanhHalf = Math.ceil(khanhPractice.questions.length / 2);
    const khanhPracticeAnswers = Object.fromEntries(khanhPractice.questions.slice(0,khanhHalf).map(q=>[q.id,pool.get(q.id)]));
    await khanh.client('attempts/'+khanhPractice.id+'/submit',{answers:khanhPracticeAnswers});
    const khanhExam = await khanh.client('attempts',{grade:9,mode:'exam'});
    const khanhExamAnswers = Object.fromEntries(khanhExam.questions.map(q=>[q.id,pool.get(q.id)]));
    await khanh.client('attempts/'+khanhExam.id+'/submit',{answers:khanhExamAnswers});

    const roster = await teacher('students?className=9%2F2');
    assert.deepEqual(roster.students.map(s=>s.id),[khanh.id,ha.id,chi.id,giang.id,dung.id,binh.id,an.id]);
    assert.ok(roster.students[0].averagePractice > 0 && roster.students[0].averagePractice < 10);
    assert.equal(roster.students[0].averageExam,10);
    assert.equal(roster.students[1].practiceAttempts,1);
    assert.equal(roster.students[1].averagePractice,10);
    assert.equal(roster.students[2].practiceAttempts,0);
    assert.equal(roster.students[2].averagePractice,null);
    assert.equal(roster.students[2].averageExam,10);
    assert.ok(roster.students[3].averagePractice > 0 && roster.students[3].averagePractice < 10);
    assert.equal(roster.students[4].practiceAttempts,1);
    assert.equal(roster.students[4].averagePractice,0);
    assert.equal(roster.students[6].practiceAttempts,0);
    assert.equal(roster.students[6].averagePractice,null);
    assert.equal(roster.students[6].visits,0);

    const paged = await teacher('students?className=9%2F2&offset=1');
    assert.equal(paged.students[0].id,ha.id);

    const bothOnly = await teacher('students?className=9%2F2&status=both');
    assert.deepEqual(bothOnly.students.map(s=>s.id),[khanh.id]);

    const scoredOnly = await teacher('students?className=9%2F2&status=scored');
    assert.deepEqual(scoredOnly.students.map(s=>s.id),[khanh.id,ha.id,chi.id,giang.id]);

    const practicedOnly = await teacher('students?className=9%2F2&status=practiced');
    assert.deepEqual(practicedOnly.students.map(s=>s.id),[khanh.id,ha.id,giang.id]);

    const submittedOnly = await teacher('students?className=9%2F2&status=submitted');
    assert.deepEqual(submittedOnly.students.map(s=>s.id),[khanh.id,ha.id,chi.id,giang.id,dung.id]);

    await teacher('students?className=9%2F2&status=invalid',undefined,400);

    const haDetail = await teacher('students/'+ha.id);
    const haOwn = await ha.client('progress');
    assert.equal(haDetail.progress.find(row=>row.grade===9).averagePractice,10);
    assert.deepEqual(haDetail.progress,haOwn.progress);
  });
  assert.equal(fraction({type:'short',answer:'3.5'},'3,50'),1);
  for(const grade of [8,9]) {
    const catalog=await teacher('catalog?grade='+grade);
    assert.ok(catalog.lessons.every(l=>l.summary));
    assert.deepEqual(catalog.lessons.filter(l=>!l.count).map(l=>l.id),grade===8 ? [] : ['g9_dichvu','g9_dothi','g9_biendong']);
    for(const {questions} of lessons(grade)){
      for(const q of questions) {
        if (!q.reviewOnly) assert.equal(fraction(q,q.answer),1,q.id);
        if(q.media) assert.equal((await fetch(base+q.media)).status,200);
      }
    }
  }
});
