import { Controller, Get, Post, Body, Patch, Param, Delete } from '@nestjs/common';
import { ClientDocumentsService } from './client-documents.service';
import { CreateClientDocumentDto } from './dto/create-client-document.dto';
import { UpdateClientDocumentDto } from './dto/update-client-document.dto';

@Controller('client-documents')
export class ClientDocumentsController {
  constructor(private readonly clientDocumentsService: ClientDocumentsService) {}

  @Post()
  create(@Body() createClientDocumentDto: CreateClientDocumentDto) {
    return this.clientDocumentsService.create(createClientDocumentDto);
  }

  @Get()
  findAll() {
    return this.clientDocumentsService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.clientDocumentsService.findOne(+id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateClientDocumentDto: UpdateClientDocumentDto) {
    return this.clientDocumentsService.update(+id, updateClientDocumentDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.clientDocumentsService.remove(+id);
  }
}
