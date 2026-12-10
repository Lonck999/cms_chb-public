import { defineStore } from "pinia";
import { apiLoginIndex } from "@/api";

export const useLoginData = defineStore("useLoginData", {
  state: () => {
    return {
      userInfoData: {
        info: "",
        token: null,
        errorMessage: "",
        status: false,
      },
      forgetData: {
        account: "",
      },
      forgetMsg: {
        errorMessage: "",
        status: false,
      },
      changeData: {
        memberId: 0,
        p: "",
        verifyCode: "",
      },
    };
  },
  actions: {
    async actionLogin(account, passWord) {
      await apiLoginIndex
        .apiLogin(account, passWord)
        .then((res) => {
          if (res.data.status) {
            this.userInfoData.token = res.data.info.token;
            this.userInfoData.info = res.data.info;
          }          
          this.userInfoData.status = res.data.status;
          this.userInfoData.errorMessage = res.data.errorMessage;          
        })
        .catch((err) => {
        });
    },
    async actionForget() {
      await apiLoginIndex.apiForget(this.forgetData.account).then((res) => {
        if (!res.data.status) {
          this.forgetMsg.errorMessage = res.data.errorMessage;          
        } else {
          this.forgetMsg.status = res.data.status;
        }
      });
      // .catch((err) => {
      // });
    },
    async actionChang() {
      await apiLoginIndex.apiChange(this.changeData).then((res) => {
        if (res.data.status) {
        } else {
        }
      });
    },
  },
});
