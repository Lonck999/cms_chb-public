import axios from "axios";

export const apiGetMember = (params) => {
  return axios.get("Member/getMemberAsync", {
    params,
  });
};

export const apiPutMemberIsEnable = (param) => {
  return axios.put(`Member/putMemberEnableAsync`, param);
};

export const apiPostMember = (param) => {
  return axios.post(`Member/postMemberAsync`, param);
};

// export const apiGetMember = (param) => {
//   return axios.get(
//     `Member/getMemberAsync?Keyword=${param.keyword ?? ""}&MemberId=${
//       param.memberId ?? ""
//     }&IsPage=${param.isPage ?? ""}&CurrentPage=${
//       param.currentPage ?? ""
//     }&PageSize=${param.pageSize ?? ""}&OrderBy=${param.orderBy ?? ""}&isDesc=${
//       param.isDesc ?? ""
//     }`,
//     param
//   );
// };

export const apiPutMember = (param) => {
  return axios.put(`Member/putMemberAsync`, param);
};

export const apiDelMember = (param) => {
  return axios.delete(
    `Member/deleteMemberAsync?memberId=${param.memberId ?? ""}`,
    param
  );
};
