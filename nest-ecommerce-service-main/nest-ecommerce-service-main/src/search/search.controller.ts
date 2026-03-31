import { Controller, Get, Query } from '@nestjs/common';
import { SearchService } from './search.service';
import { SearchQueryDto } from '../common/dto/search-params-request.dto';

@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Get()
  async getSearchResults(@Query() query: SearchQueryDto) {
    return this.searchService.getSearchResults(query);
  }
}
