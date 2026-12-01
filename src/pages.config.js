import Home from './pages/Home';
import Mapa from './pages/Mapa';
import AccountSettings from './pages/AccountSettings';
import SocialnasSiet from './pages/SocialnasSiet';
import StudioPL from './pages/StudioPL';
import MobileLayout from './components/MobileLayout';


export const PAGES = {
    "Home": Home,
    "Mapa": Mapa,
    "AccountSettings": AccountSettings,
    "socialna-siet": SocialnasSiet,
    "studio": StudioPL,
}

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: MobileLayout,
};