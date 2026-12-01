// Coordinates are percentages of each original Atlat sheet, measured on the printed image.
// Each marker points to a feature, key, or chart on that sheet.
export const atlasAnnotations = {
  'hanh-chinh': [
    [27,16,'Hà Nội','Tìm ngôi sao đỏ đánh dấu thủ đô ở phần phía Bắc. Đối chiếu màu và đường ranh xung quanh để đọc các tỉnh, thành giáp Hà Nội.'],
    [66,34,'Quần đảo Hoàng Sa','Đọc tên các đảo và đá trong cụm nằm ngoài khơi Trung Bộ. Dùng lưới kinh, vĩ tuyến để đối chiếu vị trí với đất liền.'],
    [80,63,'Quần đảo Trường Sa','Cụm đảo, đá trải rộng trên Biển Đông. Tỉ lệ và lưới tọa độ giúp so sánh khoảng cách trên bản đồ.'],
    [37,57,'Thành phố Hồ Chí Minh','Xem đường ranh của thành phố trên bản đồ chính và đối chiếu với bảng đơn vị hành chính ở cuối trang.']
  ],
  'bien-dao': [
    [13,52,'Vùng biển phía Nam','Các đường và điểm được đánh số phải đọc cùng chú giải và các bảng tọa độ bên phải. Bảng dưới bản đồ liệt kê các đặc khu.'],
    [74,84,'Mặt cắt vùng biển','Sơ đồ thể hiện các vùng nước theo khoảng cách tính từ đường cơ sở. Đọc các vạch, mũi tên và nhãn phía trên mặt cắt.']
  ],
  'ki-hieu': [
    [48,11,'Thang màu độ cao và độ sâu','Màu xanh lam biểu thị độ sâu biển. Màu xanh lục, vàng, cam và nâu phân biệt các khoảng độ cao trên đất liền.'],
    [12,44,'Quy mô công nghiệp','Các vòng tròn có kích thước khác nhau biểu thị quy mô giá trị sản xuất công nghiệp theo ngưỡng ghi trong chú giải.'],
    [53,65,'Kí hiệu nông nghiệp','Phân biệt mảng màu vùng sản xuất với các hình nhỏ đại diện cho sản phẩm trồng trọt, chăn nuôi và thủy sản.']
  ],
  'khoang-san': [
    [43,19,'Vùng than Quảng Ninh','Đối chiếu các kí hiệu than trên dải ven biển Đông Bắc với mẫu kí hiệu than đá trong chú giải.'],
    [52,70,'Khoáng sản Tây Nguyên','Ở cao nguyên phía tây dải duyên hải, dùng chú giải để nhận diện kí hiệu bô-xít và phân biệt với các khoáng sản khác.']
  ],
  'khi-hau': [
    [23,16,'Khí hậu miền Bắc','Các mũi tên và biểu đồ trạm giúp đọc hướng gió theo mùa và sự thay đổi nhiệt độ, lượng mưa trong năm.'],
    [40,79,'Lượng mưa theo mùa','So sánh bản đồ tháng V–X với bản đồ tháng XI–IV. Đọc cường độ màu theo thang lượng mưa ở dưới nhóm bản đồ.'],
    [83,45,'Nhiệt độ tháng I','Bản đồ giữa ở cột nhiệt độ cho thấy sự phân hóa nhiệt độ mùa đông. So sánh cùng một vị trí với bản đồ tháng VII ở phía dưới.']
  ],
  'bien-doi-khi-hau': [
    [27,15,'Biến thiên nhiệt độ và lượng mưa','Các biểu đồ trên cùng thể hiện biến thiên theo năm. Quan sát đường xu thế và đọc hai thang đo tương ứng.'],
    [69,71,'Nguy cơ ngập ở đồng bằng sông Cửu Long','Màu đỏ chỉ phần diện tích có nguy cơ ngập trong kịch bản nước biển dâng 100 cm ghi trên bản đồ.']
  ],
  'song': [
    [31,15,'Hệ thống sông Hồng','Mảng màu tô theo lưu vực. Đối chiếu ranh lưu vực với dòng sông và biểu đồ lưu lượng nước trung bình theo tháng.'],
    [35,81,'Hệ thống sông Mê Công','Quan sát các nhánh sông và vùng cửa sông ở đồng bằng. Dùng biểu đồ để so sánh chế độ nước giữa sông Hồng và sông Tiền.']
  ],
  'mien-tu-nhien': [
    [66,16,'Miền Bắc và Đông Bắc Bắc Bộ','Đối chiếu hướng các cánh cung, vị trí vùng đồng bằng và sự thay đổi màu độ cao từ nội địa ra ven biển.'],
    [20,15,'Miền Tây Bắc và Bắc Trung Bộ','Chú ý các dải núi cao và sự thu hẹp của đồng bằng về phía nam. Phần mặt cắt bên dưới cho thấy chênh lệch độ cao.'],
    [62,73,'Miền Nam Trung Bộ và Nam Bộ','So sánh cao nguyên phía tây với đồng bằng phía nam. Màu độ cao và các kí hiệu trên bản đồ giúp phân biệt hai dạng địa hình.']
  ],
  'dan-so': [
    [39,21,'Đồng bằng sông Hồng','Màu nền biểu thị mật độ dân số, còn kích thước biểu đồ cho biết quy mô dân số tỉnh, thành. Thành phần biểu đồ phân biệt dân cư thành thị và nông thôn.'],
    [42,78,'Đông Nam Bộ','Cụm biểu đồ quanh Thành phố Hồ Chí Minh giúp quan sát sự tập trung đô thị. Đối chiếu màu mật độ với vùng lân cận.'],
    [25,48,'Tháp dân số','So sánh bề rộng các nhóm tuổi qua hai năm. Đáy, thân và đỉnh tháp lần lượt thể hiện các nhóm tuổi trẻ, trung niên và lớn tuổi.']
  ],
  'kinh-te': [
    [37,20,'Cơ cấu kinh tế ở phía Bắc','Từng màu trong biểu đồ tròn đại diện một khu vực kinh tế. Kích thước vòng tròn dùng để so sánh quy mô GRDP giữa các địa phương.'],
    [45,80,'Kinh tế Đông Nam Bộ','Cụm biểu đồ ở phía nam giúp so sánh quy mô và cơ cấu kinh tế của Thành phố Hồ Chí Minh với các địa phương lân cận.'],
    [76,13,'GDP cả nước','Các cột và đường trên biểu đồ có đơn vị khác nhau. Đọc lần lượt quy mô GDP và tốc độ tăng trưởng theo thời gian.']
  ],
  'nong-nghiep': [
    [56,66,'Vùng sản xuất ở Tây Nguyên','Dùng màu nền để đọc vùng sản xuất, rồi dùng các hình nhỏ để xác định sản phẩm chuyên môn hóa, như cà phê.'],
    [33,83,'Nông nghiệp Đồng bằng sông Cửu Long','Đối chiếu kí hiệu cây trồng và nuôi thủy sản để nhận xét sự phân bố giữa nội đồng, cửa sông và ven biển.']
  ],
  'chan-nuoi-trong-trot': [
    [17,21,'Chăn nuôi','Các cột thể hiện quy mô đàn vật nuôi. Đọc màu theo từng loại trước khi so sánh giữa các tỉnh.'],
    [54,57,'Cây công nghiệp và cây ăn quả','Bản đồ giữa thể hiện các vùng chuyên canh và biểu đồ theo nhóm cây. Đối chiếu chú giải với khu vực Tây Nguyên.'],
    [80,75,'Cây lương thực','Dùng bản đồ bên phải để so sánh vùng trồng lúa ở Đồng bằng sông Cửu Long với Đồng bằng sông Hồng.']
  ],
  'lam-nghiep-thuy-san': [
    [17,21,'Lâm nghiệp','Màu nền biểu thị tỉ lệ diện tích rừng theo địa phương. Cột và biểu đồ bên cạnh cung cấp thêm thông tin sản xuất.'],
    [63,79,'Thủy sản phía Nam','So sánh cột nuôi trồng và khai thác ở ven biển phía Nam, đồng thời đối chiếu với màu nền trong chú giải.']
  ],
  'cong-nghiep': [
    [38,19,'Cụm công nghiệp ở Đồng bằng sông Hồng','Hà Nội và các địa phương ven biển có nhiều kí hiệu tập trung. So sánh quy mô theo vòng tròn và đọc ngành theo kí hiệu.'],
    [44,79,'Cụm công nghiệp ở Đông Nam Bộ','Quan sát mức độ tập trung công nghiệp quanh Thành phố Hồ Chí Minh và đối chiếu với màu nền giá trị sản xuất.']
  ],
  'cac-nganh-cong-nghiep': [
    [18,23,'Than, dầu khí và điện','Đọc các kí hiệu theo loại cơ sở: mỏ than, dầu khí, nhà máy điện và những yếu tố trong chú giải của bản đồ bên trái.'],
    [53,66,'Chế biến thực phẩm','Đối chiếu kí hiệu cơ sở thực phẩm, đồ uống ở bản đồ giữa với các địa phương và biểu đồ sản lượng.'],
    [79,25,'Dệt may và điện tử','Trên bản đồ bên phải, tìm các điểm tập trung quanh các đô thị và phân biệt nhóm ngành qua màu hoặc mẫu kí hiệu.']
  ],
  'giao-thong': [
    [38,20,'Đầu mối Hà Nội','Quan sát các tuyến hội tụ và dùng kiểu nét của chú giải để phân biệt đường bộ, đường sắt và tuyến bay.'],
    [51,50,'Hành lang qua miền Trung','Dải đất hẹp nằm giữa núi và biển. Đọc mạng đường bộ, đường sắt dọc bờ biển và các điểm giao với tuyến ngang.']
  ],
  'thuong-mai': [
    [26,15,'Thương mại giữa các địa phương','So sánh các cột xuất và nhập hàng của các địa phương. Màu nền cho biết tổng mức bán lẻ và doanh thu dịch vụ theo chú giải.'],
    [47,77,'Đối tác thương mại','Bản đồ thế giới ở phần ngoại thương thể hiện ý nghĩa của màu và cỡ kí hiệu theo nhóm thị trường. Đọc chú giải trước khi so sánh các thị trường.']
  ],
  'du-lich': [
    [51,20,'Vịnh Hạ Long','Tìm cụm tài nguyên du lịch ven biển Quảng Ninh. Hình dạng và màu kí hiệu giúp phân biệt di sản, cảnh quan và điểm du lịch.'],
    [54,53,'Du lịch dải duyên hải miền Trung','Đọc các kí hiệu quanh Huế, Đà Nẵng và Hội An để phân biệt tài nguyên du lịch tự nhiên với tài nguyên văn hóa.']
  ],
  'bac-bo': [
    [26,17,'Hoàng Liên Sơn','So sánh mảng màu núi cao phía tây bắc với vùng đồng bằng thấp phía đông nam trên bản đồ tự nhiên.'],
    [64,76,'Đồng bằng sông Hồng','Tìm cụm kí hiệu kinh tế quanh Hà Nội và các đô thị ven biển trên bản đồ phía dưới. Đọc ngành theo kí hiệu và màu nền.']
  ],
  'bac-trung-bo': [
    [43,24,'Địa hình Bắc Trung Bộ','Quan sát sự chuyển tiếp từ dãy Trường Sơn ở phía tây sang dải đồng bằng hẹp và biển ở phía đông.'],
    [38,70,'Hoạt động kinh tế ven biển','Dùng bản đồ kinh tế để đối chiếu vị trí các đô thị, tuyến giao thông và kí hiệu cảng với điều kiện tự nhiên phía trên.']
  ],
  'nam-trung-bo': [
    [24,44,'Các cao nguyên phía tây','Màu độ cao và các kí hiệu trên bản đồ tự nhiên giúp phân biệt cao nguyên phía tây với dải đồng bằng và biển phía đông.'],
    [85,52,'Kinh tế duyên hải','Tìm kí hiệu đô thị, hoạt động công nghiệp và cảng trên bản đồ kinh tế. So sánh mật độ các điểm ven biển với khu vực cao nguyên.']
  ],
  'nam-bo': [
    [52,32,'Đồng bằng sông Cửu Long','Theo dõi mạng sông, kênh và các cửa sông trên bản đồ tự nhiên. Đối chiếu màu độ cao để nhận ra vùng đồng bằng thấp.'],
    [66,70,'Kinh tế Đông Nam Bộ','Trên bản đồ kinh tế, tìm cụm đầu mối quanh Thành phố Hồ Chí Minh và đối chiếu với kí hiệu ngành sản xuất và giao thông.']
  ]
};
