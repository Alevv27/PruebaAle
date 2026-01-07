import { Injectable } from '@angular/core';
import * as CryptoJS from 'crypto-js';

const SecurityStorage = require('secure-web-storage');
const SECRET_KEY = 'S0fn3t2020';

@Injectable({
  providedIn: 'root'
})
export class LocalStoreService {

  private ls = window.localStorage;

  constructor() { }

  public secureStorage = new SecurityStorage(localStorage, {
    hash: function hash(key) {
      key = CryptoJS.HmacSHA256(key, SECRET_KEY);
      return key.toString();
    },
    encrypt: function encrypt(data) {
      data = CryptoJS.AES.encrypt(data, SECRET_KEY);
      
      data = data.toString();
      return data;
    },
    decrypt: function decrypt(data) {
      data = CryptoJS.AES.decrypt(data, SECRET_KEY);
 
      data = data.toString(CryptoJS.enc.Utf8);
      return data;
    }
  })

  public setItem(key, value) {
    this.secureStorage.setItem(key, JSON.stringify(value));
    
    //value = JSON.stringify(value)
    //this.ls.setItem(key, value)
    
    return true
  }

  public getItem(key) {
    //let value = this.ls.getItem(key)
    try {
      return JSON.parse(this.secureStorage.getItem(key));
      //return JSON.parse(value)
    } catch (e) {
      return null
    }
  }
  
  public clear() {
    this.ls.clear();
  }
}