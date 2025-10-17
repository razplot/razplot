import { Injectable } from '@nestjs/common';
import { CreateClientDocumentDto } from './dto/create-client-document.dto';
import { UpdateClientDocumentDto } from './dto/update-client-document.dto';

@Injectable()
export class ClientDocumentsService {
  create(createClientDocumentDto: CreateClientDocumentDto) {
    return 'This action adds a new clientDocument';
  }

  findAll() {
    return `This action returns all clientDocuments`;
  }

  findOne(id: number) {
    return `This action returns a #${id} clientDocument`;
  }

  update(id: number, updateClientDocumentDto: UpdateClientDocumentDto) {
    return `This action updates a #${id} clientDocument`;
  }

  remove(id: number) {
    return `This action removes a #${id} clientDocument`;
  }
}
