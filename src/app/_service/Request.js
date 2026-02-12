import instance from "../_utils/Utils";
import TokenService from "./ServiceToken";
import axios, { Axios } from "axios";
// import DatadateTime from '../utils/DateTimeUtils';

class request {
  //   logout = async (NIK) => {
  //     let user = TokenService.getUser();
  //     try {
  //       const response = await axios.delete(
  //         `http://192.168.0.172:209/api/auth/logout/${user.idUser}`
  //       );

  //       return response; // Melakukan sesuatu dengan data respons jika diperlukan
  //     } catch (error) {
  //       if (error.response && error.response.data) {
  //         throw error.response.data;
  //       } else {
  //         throw error;
  //       }
  //     }
  //   };

  //* AUTH
  loginUser = async (data) => {
    try {
      const req_ = await instance.post(`/user/login/`, data);
      return req_.data;
    } catch (error) {
      if (error.response && error.response.data) {
        throw error.response.data;
      } else {
        throw error;
      }
    }
  };

  login = async (data) => {
    try {
      const response = await instance.get(`/user/login/`, { params: data });
      return response?.data;
    } catch (error) {
      if (error.response && error.response?.data) {
        throw error.response?.data;
      } else {
        throw error;
      }
    }
  };

  refreshToken = async () => {
    try {
      const req_ = await instance.get(`/user/refreshtoken`, {
        headers: {
          refreshtoken: TokenService.getLocalRefreshToken(),
        },
      });

      return req_.data;
    } catch (error) {
      throw error;
    }
  };
  logoutUser = async (dataUserEdit) => {
    console.log(dataUserEdit);
    try {
      let user = null;
      if (dataUserEdit && dataUserEdit != "undefined") {
        if (!dataUserEdit.tbluserlogin?.idLogin) {
          throw new Error("Data Tidak Valid");
        } else {
          user = dataUserEdit.tbluserlogin.idLogin;
        }
      }
      console.log(user);
      let req = await instance.delete(`/user/logout/${user}`);

      return req.data;
    } catch (error) {
      throw error;
    }
  };
  //* END AUTH

  //*production voucher
  getDataByWO = async (wo, type) => {
    try {
      const response = await instance.get(`/production/production-voucher/`, {
        params: { wo: wo, type: type },
      });
      return response.data;
    } catch (error) {
      if (error.response && error.response.data) {
        throw error.response.data;
      } else {
        throw error;
      }
    }
  };

  getStartBagByWO = async (wo, type) => {
    try {
      const response = await instance.get(
        `/production/production-voucher/startbag/`,
        { params: { woStartBag: wo, type: type } }
      );
      return response.data;
    } catch (error) {
      if (error.response && error.response.data) {
        throw error.response.data;
      } else {
        throw error;
      }
    }
  };
  getEndBagByWO = async (wo, type) => {
    try {
      const response = await instance.get(
        `/production/production-voucher/endbag/`,
        { params: { woEndBag: wo, type: type } }
      );
      return response.data;
    } catch (error) {
      if (error.response && error.response.data) {
        throw error.response.data;
      } else {
        throw error;
      }
    }
  };

  postDataProdNext = async (data) => {
    try {
      const response = await instance.post(
        `/production/production-voucher/next/`,
        data
      );
      return response.data;
    } catch (error) {
      if (error.response && error.response.data) {
        throw error.response.data;
      } else {
        throw error;
      }
    }
  };
  postDataProdTrial = async (data) => {
    try {
      const response = await instance.post(
        `/production/production-voucher/trial/`,
        data
      );
      return response.data;
    } catch (error) {
      if (error.response && error.response.data) {
        throw error.response.data;
      } else {
        throw error;
      }
    }
  };

  //*QC Voucher
  getDataQcVoucherByWo = async (wo, type) => {
    try {
      const response = await instance.get(`/qc/qc-voucher/`, {
        params: { wo: wo, type: type },
      });
      return response.data;
    } catch (error) {
      if (error.response && error.response.data) {
        throw error.response.data;
      } else {
        throw error;
      }
    }
  }
}

export default new request();
