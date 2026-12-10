// 檔案轉base64
export const Base64 = (file) => {
  return new Promise((resolve, reject) => {
    const render = new FileReader();
    render.readAsDataURL(file);
    render.onload = () => resolve(render.result);
    render.onerror = (error) => reject(error);
  });
};

// base64轉檔案下載路徑
export const Base64getFile = (dataUrl, situation = "download") => {
  let arr = dataUrl.split(",");
  let mime = arr[0].match(/:(.*?);/)[1];
  let bstr = atob(arr[1]);
  let n = bstr.length;
  let u8arr = new Uint8Array(n);
  while (n--) u8arr[n] = bstr.charCodeAt(n);
  return situation === "download"
    ? URL.createObjectURL(new Blob([u8arr], { type: mime }))
    : blobToFile(new Blob([u8arr]), "");
  // return blobToFile(new Blob([u8arr], { type: mime }),"fileName");
};

// url to file
export const URLToFile = async (imgURL, fileName) => {
  let imgFile = null;
  await fetch(imgURL)
    .then((res) => {
      return res.blob();
    })
    .then((blob) => {
      imgFile = new File([blob], fileName, { type: "image/jpeg" });
    });
  return imgFile;
};

// 編輯器樣式轉出
export const styleTrans = (data) => {
  let style = document.createElement("style");
  // style.innerHTML = data?.unitHtmlStyle;
  style.textContent = data?.unitHtmlStyle;
  document.head.appendChild(style);
};

// 離開頁面清除sessionStorage
export const resetSessionStorage = (item, router, store) => {
  const whiteList = item;
  if (whiteList.indexOf(router.split("/")[1]) >= 0) {
    sessionStorage.setItem("storeData", JSON.stringify(store.paramGet));
  } else {
    sessionStorage.removeItem("storeData");
  }
  sessionStorage.removeItem("isReload");
};

export const resetSessionStorageClass = (item, router, store) => {
  const whiteList = item;
  if (whiteList.indexOf(router.split("/")[1]) >= 0) {
    sessionStorage.setItem("storeData", JSON.stringify(store.paramGetUnit));
  } else {
    sessionStorage.removeItem("storeData");
  }
  sessionStorage.removeItem("isReload");
};

export const dateChange = (time) => {
  const zero = (i) => {
    return i < 10 ? `0${i}` : i;
  };
  return `${time.getFullYear()}/${zero(time.getMonth() + 1)}/${zero(
    time.getDate()
  )}`;
};

// 數字加上千分位
export const thousandTrans = (num) => {
  const result = Number(num)
    ?.toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  return result;
};

// 月份 數字 -> 中文
export const monthTrans = (num) => {
  switch (num) {
    case 1:
      return "一月";
    case 2:
      return "二月";
    case 3:
      return "三月";
    case 4:
      return "四月";
    case 5:
      return "五月";
    case 6:
      return "六月";
    case 7:
      return "七月";
    case 8:
      return "八月";
    case 9:
      return "九月";
    case 10:
      return "十月";
    case 11:
      return "十一月";
    case 12:
      return "十二月";
    default:
      return "未定";
  }
};

export const defaultImg = (el, binding) => {
  const img = new Image();
  img.src = binding.value;
  img.onload = () => {
    el.src = binding.value;
  };

  img.onerror = () => {
    el.src = "/default.jpg";
  };
};
