import { useLocation, useNavigate } from "react-router-dom";

const useGoBack = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleGoBack = async () => {
    const path = location.state?.from || "/taller/test/";
    await navigate(path);
  };

  return handleGoBack;
};

export default useGoBack;
