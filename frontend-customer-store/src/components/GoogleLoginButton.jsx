import React from "react";
import { useDispatch } from "react-redux";
import { GoogleLogin } from "@react-oauth/google";
import { toast } from "react-toastify";
import { loginWithGoogleToken } from "../features/customerAuthSlice";

export default function GoogleLoginButton({ onSuccessRedirect }) {
  const dispatch = useDispatch();

  const handleSuccess = async (credentialResponse) => {
    if (!credentialResponse?.credential) return;
    const res = await dispatch(
      loginWithGoogleToken(credentialResponse.credential),
    );
    if (loginWithGoogleToken.fulfilled.match(res)) {
      toast.success("Signed in with Google!");
      onSuccessRedirect?.();
    } else {
      toast.error(res.payload || "Google sign-in failed");
    }
  };

  return (
    <div className="flex justify-center">
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={() => toast.error("Google Sign-In was cancelled or failed")}
        theme="outline"
        size="large"
        shape="pill"
        text="continue_with"
      />
    </div>
  );
}
