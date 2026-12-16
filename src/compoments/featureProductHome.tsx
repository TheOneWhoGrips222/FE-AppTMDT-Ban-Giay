import useAPI from "../hook/useAPI";
import {Link} from "react-router-dom";

export default function FeaturedProducts() {

    const { data, loading, error } = useAPI("/products.json");
    if (loading) {
        return <div>Loading...</div>;
    }
    if (error) {
        return <div>Lỗi: {error}</div>;
    }
    function newProduct(){
        let re = [];
        let count = 0;
        for(let i = data.length - 1; i >= 0; i--) {
            if(count < 6) {
                re.push(data[i]);
                count++;
            }
        }
        return re;
    }


    return (
        <section className="best-sellers section-padding bg-light">
            <div className="container">
                <h2 className="section-title">Sản Phẩm Mới</h2>
                <div className="category-grid">
                    {newProduct().map((item, i) => (
                    <div key={item.id} className="product-card">
                        <img src={item.images[0]} alt={item.name} />
                        <h3>{item.name}</h3>
                        <div className="price">{item.price.toLocaleString("vi-VN") + " đ"}</div>
                        <Link to={"/product-detail/" + item.id} className="btn btn-secondary">Xem chi tiết</Link>
                    </div>
                    ))}
                </div>
            </div>
        </section>
    );
}