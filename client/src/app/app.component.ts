import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

interface UrlMapping {
  longUrl: string;
  shortCode: string;
  shortUrl: string;
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, FormsModule, CommonModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  title = 'URL Shortener';
  longUrl = '';
  generatedShortUrl = '';
  urls: UrlMapping[] = [];
  isLoading = false;
  errorMessage = '';

  exampleUrls = [
    { label: '📰 News Article', url: 'https://www.example.com/news/technology/artificial-intelligence-breakthrough-2024' },
    { label: '🎥 YouTube Video', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&feature=share' },
    { label: '🛍️ Product Page', url: 'https://www.example-shop.com/products/electronics/smartphones/latest-model-2024?color=blue&storage=256gb' },
    { label: '📚 Documentation', url: 'https://docs.example.com/getting-started/installation/advanced-configuration#section-3' },
    { label: '🌐 Long URL', url: 'https://www.example.com/search?q=url+shortener&category=tools&filter=free&sort=popular&page=1&limit=20' }
  ];

  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadUrls();
  }

  shortenUrl() {
    if (!this.longUrl.trim()) {
      this.errorMessage = 'Please enter a URL';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    
    this.http.post<UrlMapping>(`${this.apiUrl}/shorten`, { longUrl: this.longUrl })
      .subscribe({
        next: (response) => {
          this.generatedShortUrl = response.shortUrl;
          this.loadUrls();
          this.isLoading = false;
        },
        error: (error) => {
          this.errorMessage = 'Failed to shorten URL';
          this.isLoading = false;
          console.error('Error:', error);
        }
      });
  }

  loadUrls() {
    this.http.get<UrlMapping[]>(`${this.apiUrl}/urls`)
      .subscribe({
        next: (urls) => {
          this.urls = urls;
        },
        error: (error) => {
          console.error('Error loading URLs:', error);
        }
      });
  }

  copyToClipboard(text: string) {
    navigator.clipboard.writeText(text).then(() => {
      alert('Copied to clipboard!');
    });
  }

  clearForm() {
    this.longUrl = '';
    this.generatedShortUrl = '';
    this.errorMessage = '';
  }

  useExample(url: string) {
    this.longUrl = url;
    this.errorMessage = '';
    this.generatedShortUrl = '';
  }
}
