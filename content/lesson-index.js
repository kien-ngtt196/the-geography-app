// Titles and starting pages from the Geography and Shared Topics indexes in the supplied textbooks.
const index = {
  8: [
    [[1,'Vị trí địa lí và phạm vi lãnh thổ Việt Nam',95,[0]],
      [2,'Địa hình Việt Nam',99,[1]],[3,'Khoáng sản Việt Nam',111,[2]]],
    [[4,'Khí hậu Việt Nam',115,[0]],[5,'Thực hành: Đọc biểu đồ khí hậu',120,[1]],
      [6,'Thuỷ văn Việt Nam',121,[2]],[7,'Vai trò của tài nguyên khí hậu và tài nguyên nước đối với sự phát triển kinh tế – xã hội của nước ta',128,[3]],
      [8,'Tác động của biến đổi khí hậu đối với tự nhiên Việt Nam',132,[4]]],
    [[9,'Thổ nhưỡng Việt Nam',136,[0,1]],[10,'Sinh vật Việt Nam',143,[2]]],
    [[11,'Phạm vi Biển Đông. Vùng biển đảo và đặc điểm tự nhiên vùng biển đảo Việt Nam',147,[0]],
      [12,'Môi trường và tài nguyên biển đảo Việt Nam',152,[1,2]]]
  ],
  9: [
    [[1,'Dân tộc và dân số',117,[0]],[2,'Phân bố dân cư và các loại hình quần cư',120,[1]],
      [3,'Lao động và việc làm',123,[2]],[4,'Thực hành: Tìm hiểu vấn đề việc làm ở địa phương và phân hoá thu nhập theo vùng',127,[3]]],
    [[5,'Nông nghiệp',129,[0]],[6,'Lâm nghiệp và thuỷ sản',136,[1]],
      [7,'Thực hành: Viết báo cáo về một mô hình sản xuất nông nghiệp có hiệu quả',141,[0]],
      [8,'Công nghiệp',142,[2]],[9,'Thực hành: Xác định một số hình thức tổ chức lãnh thổ công nghiệp ở nước ta',151,[2]],
      [10,'Dịch vụ',152,[3]],[11,'Thực hành: Tìm hiểu xu hướng phát triển ngành thương mại, du lịch',157,[4]]],
    [[12,'Vùng Trung du và miền núi phía Bắc',158,[0]],[13,'Vùng Đồng bằng sông Hồng',166,[1]],
      [14,'Vùng Bắc Trung Bộ',176,[2]],[15,'Thực hành: Tìm hiểu vấn đề phòng, chống thiên tai và ứng phó với biến đổi khí hậu ở vùng Bắc Trung Bộ',185,[2]],
      [16,'Vùng Duyên hải Nam Trung Bộ và Tây Nguyên',186,[3]],[17,'Vùng Đông Nam Bộ',195,[4]],
      [18,'Thực hành: Phân tích ý nghĩa của việc tăng cường kết nối liên vùng đối với sự phát triển của vùng Đông Nam Bộ',204,[4]],
      [19,'Vùng Đồng bằng sông Cửu Long',205,[5]],[20,'Thực hành: Tìm hiểu về tác động của biến đổi khí hậu đối với vùng Đồng bằng sông Cửu Long',213,[5]],
      [21,'Phát triển tổng hợp kinh tế và bảo vệ tài nguyên, môi trường biển, đảo',214,[6]]]
  ]
};

export function textbookLessonId(grade,number) {
  if (grade===9 && number===10) return 'g9_dichvu';
  return 'g'+grade+'_l'+(grade===9 && number>10 ? number-1 : number);
}

export function textbookLessons(grade,chapterIndex) {
  return (index[grade][chapterIndex] || []).map(([number,name,page,branches])=>({
    number,name,page,branches,
    id:textbookLessonId(grade,number)
  }));
}

export function textbookLessonTitle(grade,lesson) {
  const entry = index[grade].flatMap((_,chapter)=>textbookLessons(grade,chapter)).find(item=>item.id===lesson.id);
  return entry ? `Bài ${entry.number}. ${entry.name}` : lesson.title;
}
