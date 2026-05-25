export const getBackendErrorMessage = (err) => {
  const data = err?.response?.data;

  if (!data) {
    return "Неизвестная ошибка";
  }

  if (typeof data === "string") {
    return data;
  }

  if (data.errors && typeof data.errors === "object") {
    const messages = [];

    Object.values(data.errors).forEach((value) => {
      if (Array.isArray(value)) {
        value.forEach((item) => {
          messages.push(String(item));
        });
      } else if (typeof value === "string") {
        messages.push(value);
      }
    });

    if (messages.length > 0) {
      return messages.join("\n");
    }
  }

  if (Array.isArray(data.errors)) {
    return data.errors.join("\n");
  }

  if (typeof data.message === "string") {
    return data.message;
  }

  if (typeof data.error === "string") {
    return data.error;
  }

  if (typeof data.detail === "string") {
    return data.detail;
  }

  if (typeof data.title === "string") {
    return data.title;
  }

  if (typeof data === "object") {
    const messages = [];

    Object.values(data).forEach((value) => {
      if (Array.isArray(value)) {
        value.forEach((item) => {
          messages.push(String(item));
        });
      } else if (typeof value === "string") {
        messages.push(value);
      }
    });

    if (messages.length > 0) {
      return messages.join("\n");
    }
  }

  return "Неизвестная ошибка";
};