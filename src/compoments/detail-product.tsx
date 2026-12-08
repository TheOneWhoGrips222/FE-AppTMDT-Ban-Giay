import '../styles/product-detail.css';
export default function DetailProduct(){
    return (<>
        <main>
            <section className="product-info">
                <div className="product-detail">
                    <div className="image">
                        <img src="../../assets/images/products/giay-1.jpg" alt="Giày Nike Air Force 1 '07"/>
                    </div>
                    <div className="details">
                        <h2>Nike Air Force 1 '07 All White</h2>
                        <p className="price">2.950.000₫</p>
                        <p className="desc">
                            Nike Air Force 1 '07 là biểu tượng sneaker kinh điển với thiết kế tối giản, dễ phối đồ.
                            Thân giày làm từ da thật cao cấp kết hợp bộ đệm Nike Air êm ái, mang lại cảm giác thoải mái
                            khi di chuyển suốt cả ngày.
                        </p>

                        <div className="size-selector">
                            <span className="size-label">Chọn size (EU):</span>
                            <div className="size-list">
                                <button type="button" className="size-btn">38</button>
                                <button type="button" className="size-btn">39</button>
                                <button type="button" className="size-btn active">40</button>
                                <button type="button" className="size-btn">41</button>
                                <button type="button" className="size-btn">42</button>
                                <button type="button" className="size-btn">43</button>
                            </div>
                        </div>

                        <div className="buttons">
                            <a href="../ThanhTruong/giohang.html" className="btn add-cart">🛒 Thêm vào giỏ</a>
                            <a href="../QuangToan/Thanhtoan.html" className="btn buy-now">⚡ Mua ngay</a>
                            <a href="../ThanhTruong/yeuthich.html" className="btn favorite">❤️ Yêu thích</a>
                        </div>
                    </div>
                </div>
            </section>

            <section className="product-features">
                <h3>Đặc điểm nổi bật</h3>
                <ul>
                    <li>Chất liệu da cao cấp bền bỉ, giữ form tốt và dễ dàng vệ sinh.</li>
                    <li>Công nghệ đệm khí Nike Air giúp giảm chấn, êm chân khi đi lại nhiều.</li>
                    <li>Thiết kế lỗ thoáng khí ở mũi giày giúp hạn chế hầm bí.</li>
                    <li>Đế ngoài bằng cao su nguyên khối với rãnh chống trượt bám đường tốt.</li>
                    <li>Cam kết chính hãng 100%, hỗ trợ đổi size trong vòng 7 ngày.</li>
                </ul>
            </section>

            <section className="related-products">
                <h3>Sản phẩm tương tự</h3>
                <div className="product-section">
                    <div className="product-card">
                        <img src="../../assets/images/products/giay-2.jpg" alt="Adidas Samba OG White"/>
                        <h4>Adidas Samba OG White</h4>
                        <p>Giá: 2.800.000₫</p>
                    </div>
                    <div className="product-card">
                        <img src="../../assets/images/products/giay-3.jpg" alt="Nike Air Jordan 1 Low Panda"/>
                        <h4>Nike Air Jordan 1 Low Panda</h4>
                        <p>Giá: 3.450.000₫</p>
                    </div>
                    <div className="product-card">
                        <img src="../../assets/images/products/giay-4.jpg" alt="New Balance 550 White Grey"/>
                        <h4>New Balance 550 White Grey</h4>
                        <p>Giá: 3.100.000₫</p>
                    </div>
                </div>
            </section>
        </main>
    </>)
}