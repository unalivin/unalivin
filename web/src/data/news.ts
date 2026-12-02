import type { NewsItem } from "@/types";
import newsData from "../../data/news.json";

export const getNews = (): NewsItem[] => newsData as NewsItem[];
