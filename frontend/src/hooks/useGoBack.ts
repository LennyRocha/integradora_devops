import { useLocation, useNavigate } from "react-router-dom";

const base = import.meta.env.VITE_FRONTEND_BASE;

const useGoBack = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const handleGoBack = async () => {
    const path = location.state?.from || base;
    await navigate(path);
  };

  return handleGoBack;
};

export default useGoBack;
