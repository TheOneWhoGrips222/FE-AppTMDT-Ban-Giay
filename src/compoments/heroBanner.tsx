
import {useSelector} from "react-redux";
import {useEffect, useState} from "react";

export default function HeroBanner() {
    const banners = useSelector((state:any)=>state.banners );
    const active = getActiveBanner();
    const [activeBanner, setActiveBanner] = useState(active);


    useEffect(() => {
        if (active.length > 0 && activeBanner.length === 0) {
            setActiveBanner(active);
        }
    }, [active.length, activeBanner.length]);

    useEffect(() => {
       let l = setInterval(() => {
           moveToLast();
        }, 5000);
       return () => clearInterval(l);
    }, [activeBanner]);


    function moveToLast(){
        let re = [];
        if (activeBanner.length <= 1) return;
        for (let i = 1; i < activeBanner.length; i++) {
            re.push(activeBanner[i]);
        }
        re.push(activeBanner[0]);

        setActiveBanner(re);
    }

    function getActiveBanner(){
        let re = [];
        if (banners == null) return re;
        for (let i = 0 ; i < banners.length ; i++){
            if(banners[i].isActive == true){
                re.push(banners[i]);
            }
        }
        return re;
    }
    if (activeBanner[0] == null) return null;
    return (
        <section className="hero-banner swiper">
            <div className="swiper-wrapper">
                <div className="swiper-slide hero-slide">
                    <img src={activeBanner[0].image} alt={activeBanner[0].title}/>
                </div>


            </div>
            <div className="swiper-pagination"></div>
        </section>
    );
}