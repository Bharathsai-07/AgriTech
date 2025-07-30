# Design Document

## Overview

The Agricultural News Bulk Import feature enables administrators to import structured agricultural news data from formatted text into the existing news database. The system will parse formatted text containing state-wise agricultural news, extract individual news items, and create database entries while maintaining data integrity and avoiding duplicates.

## Architecture

The system follows a layered architecture approach:

```mermaid
graph TD
    A[API Endpoint] --> B[Request Validation]
    B --> C[Text Parser Service]
    C --> D[News Item Extractor]
    D --> E[Data Mapper]
    E --> F[Duplicate Checker]
    F --> G[News Model Validator]
    G --> H[Database Writer]
    H --> I[Response Generator]
```

### Core Components

1. **API Layer**: RESTful endpoint for receiving bulk import requests
2. **Parser Service**: Processes formatted text and extracts structured data
3. **Data Mapping Service**: Maps parsed data to News model schema
4. **Duplicate Detection Service**: Prevents duplicate entries
5. **Validation Service**: Ensures data integrity before database insertion
6. **Database Layer**: Handles news creation and persistence

## Components and Interfaces

### 1. Bulk Import API Endpoint

**Location**: `app/api/news/bulk-import/route.js`

**Interface**:
```javascript
POST /api/news/bulk-import
Content-Type: application/json

{
  "newsData": "formatted agricultural news text",
  "options": {
    "skipDuplicates": true,
    "validateOnly": false,
    "defaultLanguage": "en"
  }
}
```

**Response**:
```javascript
{
  "success": true,
  "summary": {
    "processed": 25,
    "created": 20,
    "skipped": 3,
    "failed": 2
  },
  "details": {
    "created": [...],
    "skipped": [...],
    "failed": [...]
  }
}
```

### 2. News Text Parser Service

**Location**: `lib/news-parser-service.js`

**Key Methods**:
- `parseNewsText(text)`: Main parsing function
- `extractStateNews(text)`: Extracts state-wise news sections
- `parseNewsItem(itemText)`: Parses individual news items
- `extractSources(text)`: Identifies and extracts source information

**Parsing Logic**:
1. Identify state/region markers (🏞️, 🟢, 🔵 emojis or state names)
2. Extract news items within each state section
3. Parse titles, descriptions, and source information
4. Handle numbered lists and source citations

### 3. Data Mapping Service

**Location**: `lib/news-data-mapper.js`

**Key Methods**:
- `mapToNewsSchema(parsedItem)`: Maps parsed data to News model
- `categorizeNews(content)`: Determines appropriate category
- `extractTags(content)`: Generates relevant tags
- `setPriority(content)`: Assigns priority based on content analysis

**Mapping Rules**:
- **Category Detection**: Keywords-based categorization
  - "fertilizer", "subsidy", "scheme" → "central"
  - "CM", "state government" → "state"  
  - "price", "market", "export" → "market"
  - "weather", "monsoon", "rainfall" → "weather"
  - "AI", "technology", "digital" → "technology"
- **Priority Assignment**: Based on content urgency and impact
- **Tag Generation**: Extract key terms and agricultural concepts

### 4. Duplicate Detection Service

**Location**: `lib/duplicate-checker-service.js`

**Key Methods**:
- `checkDuplicates(newsItem)`: Main duplicate detection
- `titleSimilarity(title1, title2)`: Fuzzy title matching
- `contentSimilarity(content1, content2)`: Content comparison
- `sourceDuplication(source)`: Source URL matching

**Detection Strategy**:
1. **Title Similarity**: Use Levenshtein distance (threshold: 85%)
2. **Content Matching**: Compare first 200 characters
3. **Source URL**: Exact match on source URLs
4. **Date Range**: Check for similar news within 7 days

### 5. News Validation Service

**Location**: `lib/news-validator-service.js`

**Key Methods**:
- `validateNewsItem(newsData)`: Comprehensive validation
- `validateRequiredFields(data)`: Check mandatory fields
- `validateFieldLengths(data)`: Ensure field length constraints
- `validateEnumValues(data)`: Check enum field values

## Data Models

### Parsed News Item Structure

```javascript
{
  title: String,
  description: String,
  region: String,
  sources: [String],
  sourceCount: Number,
  category: String, // inferred
  priority: String, // inferred
  tags: [String], // extracted
  publishDate: Date // current date
}
```

### News Model Mapping

The parsed data maps to the existing News schema:

```javascript
{
  title: parsedItem.title,
  summary: parsedItem.description.substring(0, 500),
  content: parsedItem.description,
  category: inferredCategory,
  region: parsedItem.region,
  language: 'en',
  source: {
    name: primarySource,
    url: constructedUrl
  },
  publishDate: new Date(),
  priority: inferredPriority,
  tags: extractedTags,
  views: 0,
  likes: 0,
  isActive: true
}
```

## Error Handling

### Error Categories

1. **Parsing Errors**: Malformed input text
2. **Validation Errors**: Invalid data format or missing required fields
3. **Database Errors**: Connection issues or constraint violations
4. **Duplicate Errors**: Attempted insertion of duplicate content

### Error Response Format

```javascript
{
  "success": false,
  "error": "Error category",
  "message": "Human-readable error message",
  "details": {
    "item": "problematic news item",
    "field": "specific field with issue",
    "reason": "detailed error reason"
  }
}
```

### Error Recovery Strategy

1. **Continue Processing**: Individual item failures don't stop the entire import
2. **Detailed Logging**: Log all errors with context for debugging
3. **Partial Success**: Return summary of successful and failed operations
4. **Rollback Prevention**: Use individual transactions to prevent partial database corruption

## Testing Strategy

### Unit Tests

1. **Parser Service Tests**
   - Test various text formats and edge cases
   - Verify correct extraction of titles, descriptions, and sources
   - Test state/region identification accuracy

2. **Data Mapper Tests**
   - Test category inference accuracy
   - Verify tag extraction functionality
   - Test priority assignment logic

3. **Duplicate Checker Tests**
   - Test similarity detection algorithms
   - Verify threshold configurations
   - Test edge cases for near-duplicates

4. **Validation Service Tests**
   - Test all validation rules
   - Verify error message accuracy
   - Test boundary conditions

### Integration Tests

1. **End-to-End API Tests**
   - Test complete import workflow
   - Verify database state after import
   - Test error handling scenarios

2. **Database Integration Tests**
   - Test News model interactions
   - Verify index usage and performance
   - Test transaction handling

### Performance Tests

1. **Large Dataset Tests**
   - Test import of 100+ news items
   - Measure processing time and memory usage
   - Verify system stability under load

2. **Concurrent Import Tests**
   - Test multiple simultaneous import requests
   - Verify data consistency
   - Test resource contention handling

## Implementation Considerations

### Text Parsing Challenges

1. **Format Variations**: Handle different text formatting styles
2. **Source Extraction**: Parse complex source citation formats
3. **State Recognition**: Identify state names in various formats
4. **Content Boundaries**: Accurately separate individual news items

### Performance Optimizations

1. **Batch Processing**: Process multiple news items in batches
2. **Database Indexing**: Utilize existing indexes for duplicate detection
3. **Memory Management**: Stream processing for large text inputs
4. **Caching**: Cache frequently accessed data during processing

### Security Considerations

1. **Input Sanitization**: Clean and validate all input text
2. **SQL Injection Prevention**: Use parameterized queries
3. **Rate Limiting**: Prevent abuse of bulk import endpoint
4. **Authentication**: Ensure only authorized users can perform bulk imports

### Scalability Considerations

1. **Horizontal Scaling**: Design for multiple server instances
2. **Database Sharding**: Consider partitioning strategies for large datasets
3. **Queue Processing**: Implement background job processing for large imports
4. **Monitoring**: Add metrics and logging for performance tracking