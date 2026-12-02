import { Component, OnInit, inject, ChangeDetectionStrategy } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Router, RouterLink } from '@angular/router';
import { Repository } from '../models/repository.model';
import { ApiService } from '../services/api.service';
import { SeoService } from '../services/seo.service';
import { NavbarComponent } from '../secondary-components/navbar/navbar.component';
import { NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-portfolio',
  templateUrl: './portfolio.component.html',
  styleUrls: ['./portfolio.component.css'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [NavbarComponent, NgClass, FormsModule, RouterLink]
})
export class PortfolioComponent implements OnInit {
  private apiService = inject(ApiService);
  private router = inject(Router);
  private seoService = inject(SeoService);

  repos: Repository[] = [];
  filteredRepos: Repository[] = [];
  tags: string[] = [];
  searchQuery = '';
  selectedTags: string[] = [];
  sortOption = '';

  async ngOnInit(): Promise<void> {
    this.updateSeoMetadata();
    await this.getRepositories();
  }

  private updateSeoMetadata(): void {
    this.seoService.updateMetadata({
      title: 'Lucas Brito - Portfolio | Open Source Projects & Development',
      description: 'Explore Lucas Brito\'s portfolio featuring open source projects, software development work, and innovative solutions in AI, Machine Learning, and Data Science.',
      keywords: 'Lucas Brito Portfolio, Open Source Projects, Software Development, GitHub Projects, AI Projects, Machine Learning Projects'
    });
  }

  async getRepositories(): Promise<void> {
    try {
      const repositories = await firstValueFrom(this.apiService.getAllRepositories('Lucs1590'));
      this.repos = repositories
        .sort((a, b) => (b.updateDate?.getTime() ?? 0) - (a.updateDate?.getTime() ?? 0))
        .filter(repo => !repo.private);
      this.filteredRepos = [...this.repos];
      this.tags = this.extractTags(this.repos);
    } catch (error) {
      console.error('Error fetching repositories:', error);
      this.repos = [];
      this.filteredRepos = [];
    }
  }

  private extractTags(repos: Repository[]): string[] {
    const allTags = repos.reduce<string[]>((tags, repo) => {
      if (repo.topics) {
        repo.topics.forEach(tag => {
          if (!tags.includes(tag)) {
            tags.push(tag);
          }
        });
      }
      return tags;
    }, []);
    return allTags.sort();
  }

  filterByTag(tag: string): void {
    if (tag === 'All') {
      this.selectedTags = [];
    } else {
      const index = this.selectedTags.indexOf(tag);
      if (index === -1) {
        this.selectedTags.push(tag);
      } else {
        this.selectedTags.splice(index, 1);
      }
    }
    this.applyFilters();
  }

  searchProjects(): void {
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.repos];

    if (this.selectedTags.length > 0) {
      filtered = filtered.filter(repo => this.selectedTags.every(tag => repo?.topics?.includes(tag)));
    }

    if (this.searchQuery.trim()) {
      const query = this.searchQuery.trim().toLowerCase();
      filtered = filtered.filter(repo => {
        const repoName = repo.name?.toLowerCase() ?? '';
        const repoDescription = repo.description?.toLowerCase() ?? '';
        const repoTopics = repo.topics ?? [];

        return (
          repoName.includes(query) ||
          repoDescription.includes(query) ||
          repoTopics.some(topic => topic.toLowerCase().includes(query))
        );
      });
    }

    if (this.sortOption) {
      filtered = this.sortProjects(filtered, this.sortOption);
    }

    this.filteredRepos = filtered;
  }

  sortProjects(repos: Repository[], sortOption: string): Repository[] {
    switch (sortOption) {
      case 'date':
        return repos.sort((a, b) => (b.updateDate?.getTime() ?? 0) - (a.updateDate?.getTime() ?? 0));
      case 'name':
        return repos.sort((a, b) => (a.name?.localeCompare(b.name ?? '') ?? 0));
      default:
        return repos;
    }
  }

  clearFilters(): void {
    this.selectedTags = [];
    this.searchQuery = '';
    this.sortOption = '';
    this.filteredRepos = [...this.repos];
  }

  navigateToProjectDetail(id: string): void {
    void this.router.navigate(['/portfolio', id]);
  }

  showProjectInfo(id: string | undefined): void {
    if (id === undefined) return;

    const repo = this.repos.find(r => r.name === id);
    if (repo) {
      repo.showInfo = true;
    }
  }

  hideProjectInfo(id: string | undefined): void {
    if (id === undefined) return;

    const repo = this.repos.find(r => r.name === id);
    if (repo) {
      repo.showInfo = false;
    }
  }

  trackByRepoName(repo: Repository): string {
    return repo.name ?? '';
  }

  trackByTag(tag: string): string {
    return tag;
  }
}
