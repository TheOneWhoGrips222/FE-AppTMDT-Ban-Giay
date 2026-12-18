import {Link} from "react-router-dom";
import '../styles/login.css';
import {useState} from "react";
export function ForgetPWPage(){
    const [errorMessage, setErrorMessage] = useState("");
    return (
        <>
            <main>
                <main className="main_container">
                    <form className="resigter">
                        <h1>Quên mật khẩu</h1>

                        <div className="input_group main_group">

                            <div className="input_field">
                                <i className="fa fa-user"></i>
                                <input type="text" id="username" value = ""  placeholder="Tên đăng nhập hoặc email "
                                       required/>
                            </div>




                        </div>


                        {errorMessage !== "" ? <p className="error">{errorMessage}</p> : null}
                        <button type="submit" className="register_button">Xác nhận</button>
                        <Link to={"/login"} className="forget">Quay lại?</Link>


                    </form>
                </main>
            </main>
        </>
    )
}