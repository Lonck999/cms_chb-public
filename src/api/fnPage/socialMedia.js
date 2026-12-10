import axios from "axios";

export const apiPostSocialMedia = (params) => {
  return axios.post("SocialMedia/postSocialMediaBackStageAsync", params);
};

export const apiGetSocialMedia = (params) => {
  return axios.get("SocialMedia/getSocialMediaBackStageAsync", { params });
};

export const apiPutSocialMedia = (params) => {
  return axios.put("SocialMedia/putSocialMediaBackStageAsync", params);
};

export const apiDeleteSocialMedia = (socialMediaBackStageId) => {
  return axios.delete("SocialMedia/deleteSocialMediaBackStageAsync", {
    params: { socialMediaBackStageId },
  });
};

export const apiPutSocialMediaTop = (socialMediaBackStageId) => {
  return axios.put("SocialMedia/putSocialMediaIsTopAsync", {
    socialMediaBackStageId,
  });
};

export const apiPutSocialMediaSort = (params) => {
  return axios.put("SocialMedia/putSocialMediaSortAsync", params);
};
