import { placeMedia } from './map-place-media.js';
import { svg } from './geography.js';
import { loadingMarkup, watchMedia } from './loading.js';
import { getLessonArt, renderBranchIcon } from './mindmap-icons.js';

const sentences = new Intl.Segmenter('vi',{granularity:'sentence'});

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

function showMindmap(lesson,grade,canHost) {
  const art = getLessonArt(lesson.id);
  const diagram = element('section',null,'chapter-mindmap');
  diagram.dataset.theme = art.theme;
  diagram.setAttribute('aria-labelledby','lesson-title');
  const graph = element('div',null,'chapter-graph');
  graph.dataset.branches = lesson.branches.length;
  const hub = element('div',null,'chapter-hub');
  const emblemWrap = element('div',null,'chapter-emblem-wrap');
  const mapArt = element('img',null,'chapter-emblem');
  mapArt.src = '/atlas/mindmap-art/'+art.emblem+'?v=2';
  mapArt.alt = art.alt;
  mapArt.width = 168;
  mapArt.height = 168;
  mapArt.decoding = 'async';
  emblemWrap.append(mapArt);
  const title = element('h2',lesson.name);
  title.id = 'lesson-title';
  const badge = element('div',null,'chapter-title-badge');
  badge.append(title,element('small','SGK lớp '+grade+' · tr. '+lesson.page));
  const [file,credit,source] = placeMedia[lesson.illustration.photo];
  const picture = element('img');
  picture.src = '/atlas/places/'+file+'.webp';
  picture.alt = lesson.illustration.caption;
  picture.width = 88;
  picture.height = 58;
  const attribution = link('',source);
  attribution.className = 'chapter-thumbnail loading-media';
  attribution.title = credit;
  attribution.target = '_blank';
  attribution.rel = 'noopener noreferrer';
  attribution.innerHTML = loadingMarkup('Ảnh…');
  attribution.append(picture);
  hub.append(emblemWrap,badge,attribution);

  const nodes = element('ul',null,'chapter-nodes');
  nodes.setAttribute('role','list');
  const lines = svg('svg',{class:'chapter-connections','aria-hidden':'true',focusable:'false'});
  lesson.branches.forEach(([heading,content,keyword],index)=>{
    const branch = element('li',null,'chapter-branch');
    branch.dataset.branch = String(index+1);
    const core = element('div',null,'chapter-branch-core');
    const branchIcon = element('span',null,'chapter-branch-icon');
    branchIcon.setAttribute('aria-hidden','true');
    branchIcon.append(renderBranchIcon(art.branches[index]));
    core.append(branchIcon,element('h3',heading));
    const leaves = element('ul',null,'chapter-leaves');
    const points = [...sentences.segment(content)].flatMap(({segment})=>segment.trim().split(/(?<=;)\s+/u)).filter(Boolean);
    if (points.length>3) points.splice(2,points.length-2,points.slice(2).join(' '));
    if (keyword) points.unshift(keyword);
    for (const point of points) leaves.append(element('li',point));
    branch.append(core,leaves);
    nodes.append(branch);
  });
  graph.append(lines,hub,nodes);
  diagram.append(graph);
  const nav = element('div',null,'lesson-actions');
  if (lesson.practiceCount) {
    nav.append(link('Luyện tập bài này','/luyen-tap?grade='+grade+'&lesson='+encodeURIComponent(lesson.id)));
  } else nav.append(element('small','Chưa có câu luyện tập cho mục này trong bộ câu hỏi gốc.'));
  if (canHost && lesson.roomCount) nav.append(link('Tổ chức trò chơi bài này','/phong-hoc?grade='+grade+'&lesson='+encodeURIComponent(lesson.id)));
  if (lesson.id==='g9_dichvu') nav.append(link('Xem bản đồ giao thông','/ban-do?lop=giao-thong'));
  return [diagram,nav];
}

function observeMindmap(graph) {
  const hub = graph.querySelector('.chapter-title-badge');
  const cards = [...graph.querySelectorAll('.chapter-branch')];
  const canvas = graph.querySelector('svg');
  const observer = new ResizeObserver(()=>{
    const frame = graph.getBoundingClientRect();
    const root = hub.getBoundingClientRect();
    const middle = box => box.top-frame.top+box.height/2;
    const curve = (x1,y1,x2,y2,bend)=>'M'+x1+' '+y1+' C'+bend+' '+y1+' '+bend+' '+y2+' '+x2+' '+y2;
    const paths = cards.map((card,index)=>{
      const heading = card.querySelector('h3').getBoundingClientRect();
      const left = index%2===0;
      const direction = left ? -1 : 1;
      const rootX = (left ? root.left : root.right)-frame.left-direction*6;
      const rootY = middle(root)+(index<2 ? -15 : 15);
      const coreX = (left ? heading.right : heading.left)-frame.left;
      const branchY = middle(heading);
      const coreEnd = (left ? heading.left : heading.right)-frame.left;
      const branch = svg('g',{'data-branch':index+1});
      branch.append(svg('path',{class:'mind-trunk',d:curve(rootX,rootY,coreX,branchY,(rootX+coreX)/2)}));
      for (const leaf of card.querySelectorAll('.chapter-leaves li')) {
        const box = leaf.getBoundingClientRect();
        const end = (left ? box.right : box.left)-frame.left+direction*(-5);
        const y = middle(box);
        branch.append(svg('path',{class:'mind-twig',d:curve(coreEnd,branchY,end,y,(coreEnd+end)/2)}));
        branch.append(svg('path',{class:'mind-arrow',d:'M'+(end-direction*5)+' '+(y-4)+' L'+end+' '+y+' L'+(end-direction*5)+' '+(y+4)}));
      }
      return branch;
    });
    canvas.setAttribute('viewBox','0 0 '+frame.width+' '+frame.height);
    canvas.replaceChildren(...paths);
  });
  observer.observe(graph);
  observer.observe(graph.querySelector('.chapter-hub'));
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
  const status = element('p',null,'chapter-status');
  status.innerHTML = loadingMarkup('Đang tải bài học…');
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
      article.replaceChildren(...showMindmap(lesson,grade,data.canHost));
      watchMedia(article);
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
