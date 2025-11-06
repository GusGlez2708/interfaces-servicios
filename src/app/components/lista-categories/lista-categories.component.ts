import { Component, OnInit } from '@angular/core';
import { CategoriesService } from '../../services/categories.service';
import { Category } from '../../interfaces/category.interface';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-lista-categories',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './lista-categories.component.html',
  styleUrls: ['./lista-categories.component.css']
})
export class ListaCategoriesComponent implements OnInit {

  categories: Category[] = [];

  constructor(private categoriesService: CategoriesService) {

  }

  ngOnInit() {
    this.categoriesService.getCategories().subscribe(data => {
      this.categories = data;
    });
  }

}