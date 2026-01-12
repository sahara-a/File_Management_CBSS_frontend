import React, { useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import authService from "../services/auth.service";
import { useLocation, useNavigate } from "react-router-dom";

export default function TwoFactorSetup() {

  const location = useLocation();
    const navigate = useNavigate();

    const setupToken = location?.state?.setup_token || "";

  const [otpauthUrl, setOtpauthUrl] = useState("");
  const [secret, setSecret] = useState("");
  const [otp, setOtp] = useState("");
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(false);

  if (!setupToken) {
  return <p>Invalid or expired 2FA setup session. Please login again.</p>;
}


  const onSetup = async () => {
    setLoading(true);
    setMsg("");
    try {
      const res = await authService.setup2FA({ setup_token: setupToken });
      // expected: { success: true, data: { otpauth_url, secret } }
      setOtpauthUrl(res?.data?.otpauth_url || "");
      setSecret(res?.data?.secret || "");
    } catch (e) {
      setMsg(e?.response?.data?.message || "Setup failed");
    } finally {
      setLoading(false);
    }
  };

  const onEnable = async () => {
    setLoading(true);
    setMsg("");
    try {
const res = await authService.enable2FA({
  setup_token: setupToken,
  otp_code: otp,
});

if (res?.success && res?.token) {
        localStorage.setItem("auth_token", res.token);
        if (res.user) {
            localStorage.setItem("auth_user", JSON.stringify(res.user));
        }

        setMsg("2FA enabled. Logging you in...");

        // go inside
        navigate("/", { replace: true });
        return;
        }

        setMsg(res?.message || "2FA enabled");

    } catch (e) {
      setMsg(e?.response?.data?.message || "Enable failed");
    } finally {
      setLoading(false);
    }
  };

return (
  <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-blue-50 to-blue-100">
    <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8">
      
      <h2 className="text-2xl font-semibold text-center mb-6">
        Two-Factor Authentication
      </h2>

      {!otpauthUrl && (
        <button
          onClick={onSetup}
          disabled={loading}
          className="w-full py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          Generate QR Code
        </button>
      )}

      {otpauthUrl && (
        <div className="mt-6 flex flex-col items-center">
          <QRCodeCanvas value={otpauthUrl} size={180} />

          {secret && (
            <p className="mt-3 text-sm text-gray-600 break-all text-center">
              Manual key: <b>{secret}</b>
            </p>
          )}

          <input
            className="mt-4 w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            placeholder="Enter 6-digit code"
            maxLength={6}
            inputMode="numeric"
          />

          <button
            onClick={onEnable}
            disabled={loading || !otp}
            className="mt-4 w-full py-2 px-4 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50"
          >
            Verify & Enable
          </button>
        </div>
      )}

      {msg && (
        <p className="mt-4 text-center text-sm text-red-600">
          {msg}
        </p>
      )}
    </div>
  </div>
);

}
