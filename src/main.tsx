import {createRoot} from "react-dom/client";
import Home from "./Home";
import Admin from "./Admin";
import "./styles.css";
const admin = window.location.pathname === "/admin" || window.location.pathname === "/admin/";
createRoot(document.getElementById("root")!).render(admin ? <Admin/> : <Home/>);
