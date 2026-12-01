import { placeMedia } from './map-place-media.js';
import { svg } from './geography.js';

const styles = document.createElement('link');
styles.rel = 'stylesheet';
styles.href = '/chapters.css';
document.head.append(styles);

function element(tag,text,className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function link(text,href) {
  const node = element('a',text);
  node.href = href;
  return node;
}

function showMindmap(lesson,grade) {
  const diagram = element('section',null,'chapter-mindmap');
  diagram.setAttribute('aria-labelledby','lesson-title');
  const graph = element('div',null,'chapter-graph');
  graph.dataset.branches = lesson.branches.length;
  const hub = element('div',null,'chapter-hub');
  const title = element('h2',lesson.name);
  title.id = 'lesson-title';
  const [file,credit,source] = placeMedia[lesson.illustration.photo];
  const picture = element('img');
  picture.src = '/atlas/places/'+file+'.webp';
  picture.alt = lesson.illustration.caption;
  picture.decoding = 'async';
  const attribution = link('Ảnh minh họa',source);
  attribution.title = credit;
  attribution.target = '_blank';
  attribution.rel = 'noopener noreferrer';
  hub.append(picture,title,element('small','SGK lớp '+grade+' · tr. '+lesson.page),attribution);

  const nodes = element('ul',null,'chapter-nodes');
  nodes.setAttribute('role','list');
  const lines = svg('svg',{class:'chapter-connections','aria-hidden':'true',focusable:'false'});
  lesson.branches.forEach(([heading,content,keyword],index)=>{
    const card = element('li',null,'chapter-branch');
    card.dataset.branch = String(index+1);
    card.append(element('h3',heading));
    if (keyword) card.append(element('strong',keyword));
    card.append(element('p',content));
    nodes.append(card);
  });
  graph.append(lines,hub,nodes);
  diagram.append(graph);
  const nav = element('div',null,'lesson-actions');
  if (lesson.practiceCount) {
    nav.append(link('Luyện tập bài này','/luyen-tap?grade='+grade+'&lesson='+encodeURIComponent(lesson.id)));
  } else nav.append(element('small','Chưa có câu luyện tập cho mục này trong bộ câu hỏi gốc.'));
  if (lesson.id==='g9_dichvu') nav.append(link('Xem bản đồ giao thông','/ban-do?lop=giao-thong'));
  return [diagram,nav];
}

function observeMindmap(graph) {
  const hub = graph.querySelector('.chapter-hub');
  const cards = [...graph.querySelectorAll('.chapter-branch')];
  const canvas = graph.querySelector('svg');
  const observer = new ResizeObserver(()=>{
    const frame = graph.getBoundingClientRect();
    const root = hub.getBoundingClientRect();
    const midY = root.top-frame.top+root.height/2;
    const paths = cards.map((card,index)=>{
      const box = card.getBoundingClientRect();
      const left = index%2===0;
      const fromX = (left ? root.left : root.right)-frame.left;
      const toX = (left ? box.right : box.left)-frame.left;
      const toY = box.top-frame.top+box.height/2;
      const bend = (fromX+toX)/2;
      return svg('path',{d:'M'+fromX+' '+midY+' C'+bend+' '+midY+' '+bend+' '+toY+' '+toX+' '+toY,'data-branch':index+1});
    });
    canvas.setAttribute('viewBox','0 0 '+frame.width+' '+frame.height);
    canvas.replaceChildren(...paths);
  });
  observer.observe(graph);
  observer.observe(hub);
  cards.forEach(card=>observer.observe(card));
  return observer;
}

export async function showChapters(target,url) {
  const grade = Number(url.searchParams.get('grade'))===9 ? 9 : 8;
  const heading = element('div',null,'study-head');
  const tabs = element('nav',null,'lesson-grades');
  tabs.setAttribute('aria-label','Chọn khối lớp');
  for (const year of [8,9]) {
    const tab = link('Lớp '+year,'/bai-hoc?grade='+year);
    if (year===grade) tab.setAttribute('aria-current','page');
    tabs.append(tab);
  }
  heading.append(element('h1','Danh sách bài học'),tabs);
  target.hidden = false;
  const status = element('p','Đang tải bài học…','chapter-status');
  status.setAttribute('role','status');
  target.replaceChildren(heading,status);
  try {
    const response = await fetch('/api/chapters?grade='+grade,{cache:'no-store'});
    const data = await response.json();
    if (!response.ok) {
      status.replaceChildren(data.error || 'Chưa tải được bài học.',' ',response.status===401 ? link('Đăng nhập','/tai-khoan') : link('Về Góc học tập','/hoc-tap'));
      return;
    }
    const layout = element('div',null,'chapter-layout');
    const menu = element('nav',null,'chapter-menu');
    menu.setAttribute('aria-label','Các chương và bài học');
    const article = element('article',null,'chapter-article');
    article.tabIndex = -1;
    const entries = [];
    for (const chapter of data.chapters) {
      const topic = chapter.lessons[0].number === undefined;
      const group = topic ? menu : element('details');
      if (!topic) group.append(element('summary',chapter.name));
      for (const lesson of chapter.lessons) {
        const button = element('button',lesson.name);
        button.type = 'button';
        button.onclick = () => selectLesson(lesson,true);
        entries.push({chapter,lesson,button,group});
        group.append(button);
      }
      if (!topic) menu.append(group);
    }
    let observer;
    function selectLesson(lesson,moveFocus) {
      for (const row of entries) {
        if (row.lesson===lesson) {
          row.button.setAttribute('aria-current','page');
          if (row.group instanceof HTMLDetailsElement) row.group.open = true;
        } else row.button.removeAttribute('aria-current');
      }
      observer?.disconnect();
      article.replaceChildren(...showMindmap(lesson,grade));
      observer = observeMindmap(article.querySelector('.chapter-graph'));
      if (moveFocus) {
        url.searchParams.delete('chuong');
        url.searchParams.set('grade',grade);
        url.searchParams.set('bai',lesson.id);
        history.replaceState(history.state,'',url);
        article.focus({preventScroll:true});
        if (matchMedia('(max-width: 860px)').matches) article.scrollIntoView({block:'start'});
      }
    }
    layout.append(menu,article);
    status.replaceWith(layout);
    const selected = entries.find(row=>row.lesson.id===url.searchParams.get('bai')) ||
      entries.find(row=>row.chapter.id===url.searchParams.get('chuong')) || entries[0];
    selectLesson(selected.lesson,false);
  } catch {
    status.replaceChildren('Chưa tải được bài học. ',link('Thử lại',url.href));
  }
}
