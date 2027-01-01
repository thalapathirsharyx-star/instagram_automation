import { Injectable } from '@nestjs/common';
import { knowledge_base } from '@Database/Table/CRM/knowledge_base';
import {
  buildPaginationMeta,
  parsePaginationQuery,
  type PaginationQueryInput,
} from '@Helper/Pagination.helper';

export interface KnowledgeBaseListQuery extends PaginationQueryInput {
  tab?: string;
}

@Injectable()
export class KnowledgeBaseService {

  async getKnowledgeBase(companyId: string, query?: KnowledgeBaseListQuery) {
    const parsed = parsePaginationQuery(query, {
      defaultLimit: 12,
      maxLimit: 100,
      allowedSortFields: ['created_on', 'title'] as const,
      defaultSortBy: 'created_on',
      defaultSortOrder: 'DESC',
    });

    if (!parsed.isPaginated && !query?.tab && !parsed.search) {
      return await knowledge_base.createQueryBuilder('kb')
        .select(['kb.id', 'kb.company_id', 'kb.title', 'kb.content', 'kb.category', 'kb.status', 'kb.created_on'])
        .where('kb.company_id = :companyId', { companyId })
        .orderBy('kb.created_on', 'DESC')
        .getMany();
    }

    const qb = knowledge_base.createQueryBuilder('kb')
      .select(['kb.id', 'kb.company_id', 'kb.title', 'kb.content', 'kb.category', 'kb.status', 'kb.created_on'])
      .where('kb.company_id = :companyId', { companyId });

    const tab = String(query?.tab || 'all').toLowerCase();
    if (tab === 'documents') {
      qb.andWhere("kb.category = 'Document'");
    } else if (tab === 'faqs') {
      qb.andWhere("kb.category = 'FAQ'");
    } else if (tab === 'facts') {
      qb.andWhere("(kb.category IS NULL OR kb.category NOT IN ('Document', 'FAQ'))");
    }

    if (parsed.search) {
      qb.andWhere(
        '(kb.title ILIKE :q OR kb.content ILIKE :q OR COALESCE(kb.category, \'\') ILIKE :q)',
        { q: `%${parsed.search}%` },
      );
    }

    const sortCol = parsed.sortBy === 'title' ? 'kb.title' : 'kb.created_on';
    qb.orderBy(sortCol, parsed.sortOrder);

    const countsQb = knowledge_base.createQueryBuilder('kb')
      .select('COUNT(*)::int', 'all_count')
      .addSelect("COUNT(*) FILTER (WHERE kb.category = 'Document')::int", 'doc_count')
      .addSelect("COUNT(*) FILTER (WHERE kb.category = 'FAQ')::int", 'faq_count')
      .addSelect("COUNT(*) FILTER (WHERE kb.category IS NULL OR kb.category NOT IN ('Document', 'FAQ'))::int", 'fact_count')
      .where('kb.company_id = :companyId', { companyId });

    const [itemsTotalTuple, rawCounts] = await Promise.all([
      qb.take(parsed.limit).skip(parsed.skip).getManyAndCount(),
      countsQb.getRawOne<{ all_count: number; doc_count: number; faq_count: number; fact_count: number }>(),
    ]);
    const [items, total] = itemsTotalTuple;

    return {
      items,
      pagination: buildPaginationMeta(parsed.page, parsed.limit, total),
      counts: {
        all: Number(rawCounts?.all_count ?? 0),
        documents: Number(rawCounts?.doc_count ?? 0),
        faqs: Number(rawCounts?.faq_count ?? 0),
        facts: Number(rawCounts?.fact_count ?? 0),
      },
    };
  }

  async createKnowledgeItem(companyId: string, data: any) {
    const item = new knowledge_base();
    item.company_id = companyId;
    item.title = data.title;
    item.content = data.content;
    item.category = data.category || 'General';
    item.created_by_id = '00000000-0000-0000-0000-000000000000';
    item.created_on = new Date();
    await item.save();
    return { Success: true, Data: item };
  }

  async deleteKnowledgeItem(companyId: string, id: string) {
    const item = await knowledge_base.findOne({ where: { id, company_id: companyId } });
    if (!item) throw new Error('Knowledge item not found');
    await item.remove();
    return { Success: true };
  }

  async updateKnowledgeItem(companyId: string, id: string, data: any) {
    const item = await knowledge_base.findOne({ where: { id, company_id: companyId } });
    if (!item) throw new Error('Knowledge item not found');
    if (data.title) item.title = data.title;
    if (data.content) item.content = data.content;
    if (data.category) item.category = data.category;
    item.updated_on = new Date();
    await item.save();
    return { Success: true, Data: item };
  }

  async uploadKnowledgeFile(companyId: string, file: any) {
    let content = '';
    const fileName = file.originalname;

    if (fileName.endsWith('.pdf')) {
      const pdfModule = require('pdf-parse');

      try {
        // Support for modern pdf-parse (v2.x) class-based API
        if (pdfModule.PDFParse) {
          const parser = new pdfModule.PDFParse({
            data: file.buffer,
            verbosity: 0
          });
          await parser.load();
          const result = await parser.getText();
          content = result.text;
        }
        // Support for classic pdf-parse (v1.x) function-based API
        else {
          const parseFunction = typeof pdfModule === 'function' ? pdfModule : pdfModule.default;
          if (typeof parseFunction === 'function') {
            const data = await parseFunction(file.buffer);
            content = data.text;
          } else {
            throw new Error('PDF parsing library structure is unrecognized.');
          }
        }
      } catch (e: any) {
        console.error('[PDF PARSE ERROR]', e.message);
        throw new Error(`Failed to parse PDF: ${e.message}`);
      }
    } else if (fileName.endsWith('.txt')) {
      content = file.buffer.toString('utf-8');
    } else {
      throw new Error('Unsupported file format. Please upload PDF or TXT.');
    }

    if (!content.trim()) throw new Error('File is empty.');

    const item = new knowledge_base();
    item.company_id = companyId;
    item.title = fileName;
    item.content = content.trim();
    item.category = 'Document';
    item.created_by_id = '00000000-0000-0000-0000-000000000000';
    item.created_on = new Date();
    await item.save();

    return { Success: true, Data: item };
  }
}
