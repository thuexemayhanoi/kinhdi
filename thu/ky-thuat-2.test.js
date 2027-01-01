// Kỹ thuật nhóm 2, cùng cách thử như nhóm 1, chạy trên phim nền `phong`. KT=KT085,KT090 để chỉ thử vài mã.
import { thuNhom } from './chung-ky-thuat.js';
export const NHOM_2 = ['anh-sang', 'bong-do', 'may-quay', 'jumpscare', 'am-thanh', 'ky-xao', 'dung-phim', 'qa'];
export const DS = thuNhom(process.env.NHOM ? process.env.NHOM.split(',') : NHOM_2);
