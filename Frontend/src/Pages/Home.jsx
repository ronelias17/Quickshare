import React, { useContext } from "react";
import { UserContext } from "../Context/UserContext";
import MainBanner from "../Components/Home/MainBanner";
import FeaturesGrid from "../Components/Home/FeaturesGrid";
import UpsellSection from "../Components/Home/UpsellSection";
import '../css/Home.css';

const Home = () => {
  const { user } = useContext(UserContext);

  return (
    <div className="home-container">
      <MainBanner user={user} />
      <FeaturesGrid />
      <UpsellSection user={user} />
    </div>
  );
};

export default Home;
