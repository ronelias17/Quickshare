import NavigationBar from "../Components/Navigation/NavigationBar";
import { Outlet} from 'react-router-dom'

const RootLayout = () => (
  <div>
    <NavigationBar/>
    <Outlet />
  </div>
);

export default RootLayout;