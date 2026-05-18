export const decodeJwtPayload = (token) => {
  try {
    const cleanToken = token.startsWith("Bearer ")
      ? token.replace("Bearer ", "")
      : token;

    const payloadBase64 = cleanToken.split(".")[1];

    if (!payloadBase64) {
      return null;
    }

    const normalizedBase64 = payloadBase64
      .replace(/-/g, "+")
      .replace(/_/g, "/");

    const decodedPayload = decodeURIComponent(
      atob(normalizedBase64)
        .split("")
        .map((char) => {
          return "%" + ("00" + char.charCodeAt(0).toString(16)).slice(-2);
        })
        .join("")
    );

    return JSON.parse(decodedPayload);
  } catch (error) {
    console.error("JWT decode error:", error);
    return null;
  }
};

export const getRoleFromJwt = (token) => {
  const payload = decodeJwtPayload(token);

  console.log("JWT PAYLOAD:", payload);

  if (!payload) {
    return "USER";
  }

  const role =
    payload.role ||
    payload.userRole ||
    payload.authority ||
    payload.roles?.[0] ||
    payload.authorities?.[0] ||
    payload.scope ||
    payload.scopes?.[0] ||
    "USER";

  if (typeof role === "string") {
    if (role.includes("ADMIN")) {
      return "ADMIN";
    }

    if (role.includes("USER") || role.includes("CLIENT")) {
      return "USER";
    }
  }

  return role;
};