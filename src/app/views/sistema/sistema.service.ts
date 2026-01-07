import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable()
export class SistemaService {

  constructor(
    private http: HttpClient
  ) {}

}
