import { Component, OnInit } from '@angular/core';
import { NewsService } from '../../services/news.service';
import { New } from '../../interfaces/new.interface';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-lista-news',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './lista-news.component.html',
  styleUrls: ['./lista-news.component.css']
})
export class ListaNewsComponent implements OnInit {

  news: New[] = [];

  constructor(private newsService: NewsService) {

  }

  ngOnInit() {
    this.newsService.getNews().subscribe(data => {
      this.news = data;
    });
  }

}