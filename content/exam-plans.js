import { textbookLessonId } from './lesson-index.js';

// Teaching order and test weeks follow the 2026–2027 Appendix III documents.
const range = (grade,first,last) => Array.from({length:last-first+1},(_,index)=>textbookLessonId(grade,first+index));
const group = (title,lessonIds,counts,questionIds) => ({title,lessonIds,counts,questionIds});
const periods = [
  ['hk1-midterm','Giữa học kì I','I',9],
  ['hk1-final','Cuối học kì I','I',18],
  ['hk2-midterm','Giữa học kì II','II',26],
  ['hk2-final','Cuối học kì II','II',35]
];

const scope8 = [
  {
    groups:[
      group('Bài 1–3 · Vị trí, địa hình và khoáng sản',range(8,1,3),[4,1,1]),
      group('Bài 4–5 · Khí hậu và thực hành biểu đồ khí hậu',range(8,4,5),[4,1,1])
    ]
  },
  {
    groups:[
      group('Bài 1–5 · Ôn kiến thức trước giữa kì',range(8,1,5),[3,1,0]),
      group('Bài 6–8 · Thủy văn, vai trò của khí hậu và nước, biến đổi khí hậu',range(8,6,8),[5,1,2])
    ]
  },
  {
    note:'Phụ lục dành một tiết cho Bài 10 trước giữa kì II. Đề thử chỉ dùng câu hỏi ở mục mở đầu về sự đa dạng sinh vật.',
    groups:[
      group('Bài 9 · Thổ nhưỡng Việt Nam',range(8,9,9),[6,1,2]),
      group('Bài 10 · Sự đa dạng về loài, nguồn gen và hệ sinh thái',range(8,10,10),[2,1,0],[
        'g8_l10_mcq_1','g8_l10_mcq_2','g8_l10_mcq_3','g8_l10_mcq_4','g8_l10_mcq_5','g8_l10_tf_1','g8_l10_tf_2'
      ])
    ]
  },
  {
    groups:[
      group('Bài 9 · Thổ nhưỡng Việt Nam',range(8,9,9),[2,1,0]),
      group('Bài 10 · Sinh vật và bảo tồn đa dạng sinh học',range(8,10,10),[2,0,1]),
      group('Bài 11–12 · Biển Đông, tự nhiên, môi trường và tài nguyên biển đảo',range(8,11,12),[3,1,1]),
      group('Chủ đề 2 · Chủ quyền, các quyền và lợi ích hợp pháp ở Biển Đông',['g8_l14'],[1,0,0])
    ]
  }
];

const scope9 = [
  {
    groups:[
      group('Bài 1–4 · Dân cư, quần cư, lao động và việc làm',range(9,1,4),[4,1,1]),
      group('Bài 5–6 · Nông nghiệp, lâm nghiệp và thủy sản',range(9,5,6),[4,1,1])
    ]
  },
  {
    note:'Bài 10 Dịch vụ có trong phạm vi ôn tập, nhưng ngân hàng hiện chưa có câu dành riêng cho bài này. Bài 14 bắt đầu sau buổi kiểm tra tuần 18.',
    groups:[
      group('Bài 1–6 · Ôn dân cư và nông, lâm, thủy sản',range(9,1,6),[3,1,0]),
      group('Bài 7–9 và 11 · Mô hình nông nghiệp, công nghiệp, thực hành thương mại và du lịch',
        [...range(9,7,9),textbookLessonId(9,11)],[3,0,1]),
      group('Bài 12–13 · Trung du và miền núi phía Bắc, Đồng bằng sông Hồng',range(9,12,13),[2,1,1])
    ]
  },
  {
    note:'Bài 19 bắt đầu sau buổi kiểm tra giữa kì II, ở tuần 26.',
    groups:[
      group('Bài 14–15 · Bắc Trung Bộ và thực hành phòng chống thiên tai',range(9,14,15),[3,1,1]),
      group('Bài 16 · Duyên hải Nam Trung Bộ và Tây Nguyên',range(9,16,16),[2,0,1]),
      group('Bài 17–18 · Đông Nam Bộ và kết nối liên vùng',range(9,17,18),[3,1,0])
    ]
  },
  {
    groups:[
      group('Bài 14–18 · Ôn các vùng từ Bắc Trung Bộ đến Đông Nam Bộ',range(9,14,18),[2,1,0]),
      group('Bài 19–20 · Đồng bằng sông Cửu Long và biến đổi khí hậu',range(9,19,20),[3,0,1]),
      group('Bài 21 · Kinh tế và bảo vệ tài nguyên, môi trường biển đảo',range(9,21,21),[2,1,1]),
      group('Chủ đề 2 · Văn minh châu thổ sông Hồng và sông Cửu Long',['g9_l21'],[1,0,0])
    ]
  }
];

export function examPlans(grade) {
  const scope = grade===8 ? scope8 : scope9;
  const plans = periods.map(([id,title,term,week],index)=>({id,title,term,week,...scope[index]}));
  if (grade===9) plans.push({
    id:'midterm1',title:'Giữa học kì I · Đề mẫu của trường',term:'I',week:9,
    groups:[{title:'Bài 1–3 và 5 · Dân cư, lao động và nông nghiệp'}],
    note:'Dùng nguyên phần trắc nghiệm trong đề mẫu đã cung cấp. Đề gốc còn có phần tự luận 3 điểm.'
  });
  return plans;
}
