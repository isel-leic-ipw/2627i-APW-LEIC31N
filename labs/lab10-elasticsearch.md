# Lab 10 - Elasticsearch REST API

## Overview

In this lab, you will learn how to use **Elasticsearch** and its **REST API** to manage indices and perform CRUD operations on documents.

## Table of Contents

1. [Introduction](#introduction)
2. [Setup](#setup)
3. [Core Concepts](#core-concepts)
4. [Exercises](#exercises)
5. [Quick Reference](#quick-reference)

---

## Introduction

Elasticsearch is a **distributed search and analytics engine** built on Apache Lucene. It's used for:

- 🔍 Full-text search
- 📊 Real-time data analysis
- 📋 Log indexing
- 🏪 Application search

### Key Concepts

- **Index**: A collection of documents (like a database table)
- **Document**: A JSON object stored in an index (like a database row)
- **Mapping**: The schema that defines how documents are indexed
- **Field**: An individual property within a document
- **REST API**: HTTP interface for all operations

---

## Setup

### Prerequisites

- Docker and Docker Compose installed
- VS Code with REST Client extension
- Basic knowledge of HTTP and JSON

### Start Elasticsearch

The Docker configuration is in [labs/elasticsearch/docker-compose.yml](elasticsearch/docker-compose.yml).

```bash
cd labs/elasticsearch
docker compose up -d
```

Verify it's running:
```bash
curl http://localhost:9200/
```

---

## Core Concepts

### Indices and Mappings

An index is created with a **mapping** that defines field types:

```json
{
  "mappings": {
    "properties": {
      "name": {"type": "text"},      // Full-text search
      "category": {"type": "keyword"}, // Exact match
      "price": {"type": "float"},      // Decimal number
      "created_at": {"type": "date"},  // Date
      "available": {"type": "boolean"} // True/False
    }
  }
}
```

### PUT vs POST - Critical Difference

| Aspect | PUT | POST |
|--------|-----|------|
| **ID** | You specify | Auto-generated |
| **URL** | `/index/_doc/{id}` | `/index/_doc` |
| **Idempotent** | Yes (repeat = same result) | No (repeat = new doc) |
| **When to use** | Products, users (natural ID) | Logs, events, comments |

**PUT Example** (specific ID):
```
PUT /products/_doc/1
{ "name": "Laptop", "price": 1299.99 }
```
Repeat 2x? Result: 1 document (replaces)

**POST Example** (auto-generated):
```
POST /products/_doc
{ "name": "Laptop", "price": 1299.99 }
```
Repeat 2x? Result: 2 different documents

### CRUD Summary

| Operation | Method | Endpoint |
|-----------|--------|----------|
| **Create (specific ID)** | PUT | `/index/_doc/{id}` |
| **Create (auto ID)** | POST | `/index/_doc` |
| **Read** | GET | `/index/_doc/{id}` |
| **Update (full)** | PUT | `/index/_doc/{id}` |
| **Update (partial)** | POST | `/index/_update/{id}` |
| **Delete** | DELETE | `/index/_doc/{id}` |

### Query Types

**Match** (Full-text, approximate):
```json
{"query": {"match": {"name": "laptop"}}}
```

**Term** (Exact match on keywords):
```json
{"query": {"term": {"category": "electronics"}}}
```

**Range** (Numerical/date intervals):
```json
{"query": {"range": {"price": {"gte": 100, "lte": 500}}}}
```

**Bool** (Multiple conditions AND/OR/NOT):
```json
{
  "query": {
    "bool": {
      "must": [{"term": {"category": "electronics"}}],
      "filter": [{"range": {"price": {"lt": 2000}}}]
    }
  }
}
```

---

## Exercises

All HTTP files are in **`labs/elasticsearch/`**.

### Exercise 1: Health Check and Indices ⭐

**Goal**: Verify Elasticsearch is running and create indices.

**Files**: 
- [00-health-check.http](elasticsearch/00-health-check.http)
- [01-create-indices.http](elasticsearch/01-create-indices.http)

**Tasks**:
1. Execute `00-health-check.http` → See JSON response ✅
2. Execute `01-create-indices.http` to create `products` and `users` indices
3. Verify mappings with `GET /products/_mapping`

**Key Points**:
- Indices without `settings` use Elasticsearch defaults
- Mapping defines field types
- keyword = exact match, text = full-text search

---

### Exercise 2: PUT vs POST ⭐⭐

**Goal**: Understand the practical difference between PUT and POST.

**File**: [02-create-documents.http](elasticsearch/02-create-documents.http)

**Tasks**:
1. Use PUT to create products with specific IDs (1, 2, 3)
   - Repeat the same PUT 2x → Result: 1 document (idempotent)
   
2. Use POST to create products with auto-generated IDs
   - Repeat the same POST 2x → Result: 2 different documents

3. Verify documents with `GET /products/_search`

**Key Points**:
- PUT with ID: controls identity, idempotent
- POST without ID: Elasticsearch generates ID, not idempotent
- PUT on existing doc: replaces everything
- POST always creates new

**Questions to Answer**:
- When would you use PUT? (Product with product_id)
- When would you use POST? (Logs, comments without ID)

---

### Exercise 3: Read Documents ⭐

**Goal**: Retrieve documents in different ways.

**File**: [03-read-documents.http](elasticsearch/03-read-documents.http)

**Tasks**:
1. `GET /products/_doc/1` → Specific document
2. `GET /products/_search` → All documents
3. `HEAD /products/_doc/1` → Check existence (200/404)
4. `GET /products/_search?_source=name,price` → Specific fields only

**Key Points**:
- GET with ID = exact lookup
- GET with /_search = general search
- HEAD checks existence without body
- _source parameter filters returned fields

---

### Exercise 4: Update Documents ⭐⭐

**Goal**: Modify documents in different ways.

**File**: [04-update-documents.http](elasticsearch/04-update-documents.http)

**Tasks**:
1. **PUT** (replace all):
   - Send complete document
   - Repeat 2x → Same result

2. **POST _update** (partial merge):
   - Send only fields to change
   - Elasticsearch merges with existing

3. **Painless Scripts** (conditional):
   - Increment stock: `ctx._source.stock += params.increment`
   - Update based on condition

**Key Points**:
- PUT = complete replacement (all fields required)
- POST _update = merge (only changed fields)
- Scripts = complex logic (loops, conditions)

---

### Exercise 5: Delete Documents ⭐

**Goal**: Remove documents.

**File**: [05-delete-documents.http](elasticsearch/05-delete-documents.http)

**Tasks**:
1. `DELETE /products/_doc/1` → Delete specific document
2. `POST /products/_delete_by_query` → Delete by condition
   - Example: `{"query": {"term": {"category": "accessories"}}}`
3. `DELETE /products` → Delete entire index ⚠️

**Key Points**:
- DELETE document is irreversible
- DELETE by query can delete multiple documents
- DELETE index removes structure + data

---

### Exercise 6: Basic Searches ⭐⭐

**Goal**: Master basic search types.

**File**: [06-search-operations.http](elasticsearch/06-search-operations.http)

**Tasks**:

1. **Match** (approximate text search):
   ```json
   {"query": {"match": {"name": "laptop"}}}
   ```

2. **Term** (exact keyword match):
   ```json
   {"query": {"term": {"category": "electronics"}}}
   ```

3. **Range** (numerical/date intervals):
   ```json
   {"query": {"range": {"price": {"gte": 100, "lte": 500}}}}
   ```

4. **Sorting**:
   ```json
   {
     "query": {"match_all": {}},
     "sort": [{"price": {"order": "asc"}}]
   }
   ```

5. **Pagination**:
   ```json
   {
     "from": 0, "size": 10,
     "query": {"match_all": {}}
   }
   ```

6. **Aggregations** (data analysis):
   ```json
   {
     "size": 0,
     "aggs": {
       "by_category": {
         "terms": {"field": "category"}
       }
     }
   }
   ```

**Key Points**:
- Match: intelligent search with text analysis
- Term: exact match (use on keywords!)
- Range: numerical/date comparisons
- Sorting: order: asc/desc
- Pagination: from + size
- Aggregations: data analysis (count, avg, sum)

---

### Exercise 7: Advanced Searches ⭐⭐⭐ (Optional)

**Goal**: Combine multiple conditions.

**File**: [07-advanced-examples.http](elasticsearch/07-advanced-examples.http)

**Tasks**:

1. **Bool Query** (AND logic):
   ```json
   {
     "query": {
       "bool": {
         "must": [
           {"term": {"category": "electronics"}},
           {"range": {"price": {"lt": 2000}}}
         ]
       }
     }
   }
   ```

2. **Bool Query** (OR logic):
   ```json
   {
     "query": {
       "bool": {
         "should": [
           {"term": {"category": "electronics"}},
           {"term": {"category": "accessories"}}
         ]
       }
     }
   }
   ```

3. **Bool Query** (NOT logic):
   ```json
   {
     "query": {
       "bool": {
         "must_not": [{"term": {"available": false}}]
       }
     }
   }
   ```

4. **Multi-field search**:
   ```json
   {
     "query": {
       "multi_match": {
         "query": "laptop",
         "fields": ["name", "description"]
       }
     }
   }
   ```

**Key Points**:
- Bool.must = AND (all must be true)
- Bool.should = OR (any can be true)
- Bool.must_not = NOT (none should be true)
- multi_match searches multiple fields

---

### Exercise 8: Aggregations ⭐⭐⭐ (Optional)

**Goal**: Analyze data with aggregations.

**File**: [06-search-operations.http](elasticsearch/06-search-operations.http)

**Tasks**:

1. **Terms aggregation** (count by):
   ```json
   {
     "size": 0,
     "aggs": {
       "categories": {
         "terms": {"field": "category", "size": 10}
       }
     }
   }
   ```

2. **Nested aggregation** (average per category):
   ```json
   {
     "size": 0,
     "aggs": {
       "by_category": {
         "terms": {"field": "category"},
         "aggs": {
           "avg_price": {"avg": {"field": "price"}}
         }
       }
     }
   }
   ```

3. **Multiple metrics**:
   ```json
   {
     "size": 0,
     "aggs": {
       "min_price": {"min": {"field": "price"}},
       "max_price": {"max": {"field": "price"}},
       "avg_price": {"avg": {"field": "price"}}
     }
   }
   ```

**Key Points**:
- Aggregations analyze data (don't return docs)
- `size: 0` returns only aggregations, no documents
- terms = count occurrences
- avg/min/max = statistics
- nested = aggregate within aggregations

---

### Exercise 9: Real-World Cases ⭐⭐⭐ (Optional)

**Goal**: Apply to practical situations.

**File**: [07-advanced-examples.http](elasticsearch/07-advanced-examples.http)

Contains **20+ real-world examples**:
- E-commerce: Cheap products in stock
- Recommendations: Similar products
- Analytics: Low stock by category
- Filtering: Date range queries
- Auto-complete: Prefix queries
- Revenue analysis by category
- Bulk operations
- And more...

**Key Points**:
- Real-world patterns
- Performance best practices
- Efficient pagination
- Bulk operations

---

## Learning Progression

| Exercise | Level | Topics | Status |
|----------|-------|--------|--------|
| 1 | ⭐ | Indices, mappings | Required |
| 2 | ⭐⭐ | PUT vs POST (crucial!) | Required |
| 3 | ⭐ | Reading documents | Required |
| 4 | ⭐⭐ | Updating (3 methods) | Required |
| 5 | ⭐ | Deleting | Required |
| 6 | ⭐⭐ | Basic searches | Required |
| 7 | ⭐⭐⭐ | Complex bool queries | **Optional** |
| 8 | ⭐⭐⭐ | Aggregations | **Optional** |
| 9 | ⭐⭐⭐ | Real-world cases | **Optional** |

---

## Quick Reference

### Common URLs

```
GET  /_cluster/health           # Cluster status
GET  /_cat/indices              # List indices
GET  /products/_search          # Search
POST /products/_doc             # Create (auto-id)
PUT  /products/_doc/1           # Create (id=1)
POST /products/_update/1        # Partial update
DELETE /products/_doc/1         # Delete document
DELETE /products                # Delete index
```

### Field Types

| Type | Use |
|------|-----|
| `text` | Full-text search |
| `keyword` | Exact matching |
| `integer` | Whole numbers |
| `float` | Decimals |
| `boolean` | True/False |
| `date` | Dates |

---

## Troubleshooting

### "Connection refused"
```bash
docker compose ps
docker compose logs elasticsearch
docker compose restart
```

### "Port 9200 already in use"
Edit `docker-compose.yml`:
```yaml
ports:
  - "9201:9200"
```

### Elasticsearch unresponsive
```bash
docker stats elasticsearch-lab
```

---

## Next Steps

After completing all 9 exercises:

- Elasticsearch clustering (multiple nodes)
- Kibana for visualization
- Security and authentication
- Performance tuning

---

## References

- [Elasticsearch Documentation](https://www.elastic.co/guide/en/elasticsearch/reference/8.11)
- [Query DSL Guide](https://www.elastic.co/guide/en/elasticsearch/reference/current/query-dsl.html)
- [REST API Reference](https://www.elastic.co/guide/en/elasticsearch/reference/current/rest-apis.html)

---

## Getting Started

**Practical files in**: [labs/elasticsearch/](elasticsearch/)

**Start with**: [00-health-check.http](elasticsearch/00-health-check.http)

**Then execute**: 00-health-check.http → 01-create-indices.http → ...
