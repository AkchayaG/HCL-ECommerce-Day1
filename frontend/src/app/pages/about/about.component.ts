import { Component } from '@angular/core';
@Component({selector:'app-about', standalone:true, template:`
  <section class="page-heading"><p class="eyebrow">06 DECEMBER 2026</p><h1>Project foundation</h1><p>HCL .NET Full Stack revision · Day 1</p></section>
  <div class="panel"><h2>Application architecture</h2><div class="architecture"><span>Angular UI</span><span>→</span><span>.NET Web API</span><span>→</span><span>EF Core</span><span>→</span><span>SQL Server</span></div><p>The frontend uses standalone components, routing, data binding and lifecycle hooks. The backend uses dependency injection, entities, DbContext and EF Core migrations. Full product CRUD and authentication are later-day features.</p></div>
`})
export class AboutComponent {}
