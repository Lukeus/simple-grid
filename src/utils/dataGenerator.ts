import { GridColumn, GridData, GridCell } from '@/types';

export interface DataGeneratorConfig {
  rowCount: number;
  columns?: DataColumnConfig[];
  seed?: number; // For consistent random data
  includeNullValues?: boolean;
  nullPercentage?: number; // 0-100
}

export interface DataColumnConfig {
  id: string;
  title: string;
  type:
    | 'text'
    | 'number'
    | 'boolean'
    | 'date'
    | 'email'
    | 'name'
    | 'company'
    | 'address'
    | 'phone'
    | 'currency';
  width: number;
  nullable?: boolean;
  customGenerator?: () => any;
}

class SeededRandom {
  private seed: number;

  constructor(seed: number = Date.now()) {
    this.seed = seed % 2147483647;
    if (this.seed <= 0) this.seed += 2147483646;
  }

  next(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed;
  }

  nextFloat(): number {
    return (this.next() - 1) / 2147483646;
  }

  nextInt(min: number, max: number): number {
    return Math.floor(this.nextFloat() * (max - min + 1)) + min;
  }

  nextBoolean(): boolean {
    return this.nextFloat() > 0.5;
  }

  choice<T>(array: T[]): T {
    return array[this.nextInt(0, array.length - 1)];
  }
}

class DataGenerator {
  private random: SeededRandom;
  private firstNames = [
    'James',
    'Mary',
    'John',
    'Patricia',
    'Robert',
    'Jennifer',
    'Michael',
    'Linda',
    'William',
    'Elizabeth',
    'David',
    'Barbara',
    'Richard',
    'Susan',
    'Joseph',
    'Jessica',
    'Thomas',
    'Sarah',
    'Christopher',
    'Karen',
    'Charles',
    'Helen',
    'Daniel',
    'Nancy',
    'Matthew',
    'Betty',
    'Anthony',
    'Dorothy',
    'Mark',
    'Lisa',
    'Donald',
    'Sandra',
    'Steven',
    'Donna',
    'Paul',
    'Carol',
    'Andrew',
    'Ruth',
    'Joshua',
    'Sharon',
  ];

  private lastNames = [
    'Smith',
    'Johnson',
    'Williams',
    'Brown',
    'Jones',
    'Garcia',
    'Miller',
    'Davis',
    'Rodriguez',
    'Martinez',
    'Hernandez',
    'Lopez',
    'Gonzalez',
    'Wilson',
    'Anderson',
    'Thomas',
    'Taylor',
    'Moore',
    'Jackson',
    'Martin',
    'Lee',
    'Perez',
    'Thompson',
    'White',
    'Harris',
    'Sanchez',
    'Clark',
    'Ramirez',
    'Lewis',
    'Robinson',
    'Walker',
    'Young',
  ];

  private companies = [
    'Acme Corp',
    'TechStart Inc',
    'Global Solutions',
    'Innovation Labs',
    'Digital Dynamics',
    'Future Systems',
    'Smart Technologies',
    'Advanced Analytics',
    'Cloud Computing Co',
    'Data Insights LLC',
    'Quantum Solutions',
    'Cyber Security Plus',
    'AI Innovations',
    'Blockchain Ventures',
    'IoT Solutions',
    'Machine Learning Corp',
    'Big Data Systems',
    'Mobile Apps Inc',
    'Web Solutions',
    'Software Engineering Co',
    'Tech Consulting',
    'Digital Marketing Co',
    'E-commerce Solutions',
    'Fintech Innovations',
    'Health Tech',
  ];

  private cities = [
    'New York',
    'Los Angeles',
    'Chicago',
    'Houston',
    'Phoenix',
    'Philadelphia',
    'San Antonio',
    'San Diego',
    'Dallas',
    'San Jose',
    'Austin',
    'Jacksonville',
    'Fort Worth',
    'Columbus',
    'Charlotte',
    'Seattle',
    'Denver',
    'Boston',
    'El Paso',
    'Nashville',
    'Detroit',
    'Oklahoma City',
    'Portland',
    'Las Vegas',
  ];

  private departments = [
    'Engineering',
    'Sales',
    'Marketing',
    'HR',
    'Finance',
    'Operations',
    'Support',
    'Product',
    'Design',
    'Legal',
    'Research',
    'Quality Assurance',
    'Data Science',
    'DevOps',
    'Security',
    'Business Development',
    'Customer Success',
    'Analytics',
  ];

  private jobTitles = [
    'Software Engineer',
    'Product Manager',
    'Designer',
    'Data Scientist',
    'Marketing Manager',
    'Sales Representative',
    'DevOps Engineer',
    'Business Analyst',
    'QA Engineer',
    'Customer Success Manager',
    'HR Manager',
    'Finance Analyst',
    'Operations Manager',
    'Security Engineer',
    'Research Scientist',
    'Legal Counsel',
    'Support Specialist',
  ];

  constructor(seed?: number) {
    this.random = new SeededRandom(seed);
  }

  generateName(): string {
    const first = this.random.choice(this.firstNames);
    const last = this.random.choice(this.lastNames);
    return `${first} ${last}`;
  }

  generateEmail(name?: string): string {
    if (!name) name = this.generateName();
    const [first, last] = name.toLowerCase().split(' ');
    const domains = [
      'gmail.com',
      'yahoo.com',
      'hotmail.com',
      'outlook.com',
      'company.com',
    ];
    const domain = this.random.choice(domains);
    const separator = this.random.choice(['.', '_', '']);
    return `${first}${separator}${last}@${domain}`;
  }

  generatePhone(): string {
    const areaCode = this.random.nextInt(200, 999);
    const exchange = this.random.nextInt(200, 999);
    const number = this.random.nextInt(1000, 9999);
    return `(${areaCode}) ${exchange}-${number}`;
  }

  generateCompany(): string {
    return this.random.choice(this.companies);
  }

  generateAddress(): string {
    const streetNumber = this.random.nextInt(1, 9999);
    const streets = [
      'Main St',
      'Oak Ave',
      'Park Rd',
      'First St',
      'Second St',
      'Elm St',
      'Washington Ave',
    ];
    const street = this.random.choice(streets);
    const city = this.random.choice(this.cities);
    const states = ['CA', 'NY', 'TX', 'FL', 'IL', 'PA', 'OH', 'GA', 'NC', 'MI'];
    const state = this.random.choice(states);
    const zip = this.random.nextInt(10000, 99999);
    return `${streetNumber} ${street}, ${city}, ${state} ${zip}`;
  }

  generateDepartment(): string {
    return this.random.choice(this.departments);
  }

  generateJobTitle(): string {
    return this.random.choice(this.jobTitles);
  }

  generateSalary(): number {
    return this.random.nextInt(30000, 200000);
  }

  generateAge(): number {
    return this.random.nextInt(22, 65);
  }

  generateDate(startYear: number = 2020, endYear: number = 2024): Date {
    const start = new Date(startYear, 0, 1);
    const end = new Date(endYear, 11, 31);
    const randomTime =
      start.getTime() +
      this.random.nextFloat() * (end.getTime() - start.getTime());
    return new Date(randomTime);
  }

  generateScore(): number {
    return Math.round(this.random.nextFloat() * 100 * 100) / 100; // 0-100 with 2 decimals
  }

  generateStatus(): string {
    const statuses = [
      'Active',
      'Inactive',
      'Pending',
      'Completed',
      'Draft',
      'Published',
    ];
    return this.random.choice(statuses);
  }

  generatePriority(): string {
    const priorities = ['Low', 'Medium', 'High', 'Critical', 'Urgent'];
    return this.random.choice(priorities);
  }

  generateCurrency(): string {
    const amount = this.random.nextFloat() * 10000;
    return `$${amount.toFixed(2)}`;
  }

  generateValue(
    type: DataColumnConfig['type'],
    columnConfig?: DataColumnConfig
  ): any {
    if (columnConfig?.customGenerator) {
      return columnConfig.customGenerator();
    }

    switch (type) {
      case 'text':
        return this.random.choice([
          'Lorem',
          'Ipsum',
          'Dolor',
          'Sit',
          'Amet',
          'Consectetur',
          'Adipiscing',
        ]);
      case 'number':
        return this.random.nextInt(1, 10000);
      case 'boolean':
        return this.random.nextBoolean();
      case 'date':
        return this.generateDate();
      case 'email':
        return this.generateEmail();
      case 'name':
        return this.generateName();
      case 'company':
        return this.generateCompany();
      case 'address':
        return this.generateAddress();
      case 'phone':
        return this.generatePhone();
      case 'currency':
        return this.generateCurrency();
      default:
        return `Value ${this.random.nextInt(1, 1000)}`;
    }
  }

  shouldBeNull(
    config: DataGeneratorConfig,
    columnConfig?: DataColumnConfig
  ): boolean {
    if (!config.includeNullValues) return false;
    if (columnConfig && !columnConfig.nullable) return false;

    const percentage = config.nullPercentage || 5; // Default 5% null values
    return this.random.nextFloat() * 100 < percentage;
  }
}

export function generateGridData(config: DataGeneratorConfig): GridData {
  const generator = new DataGenerator(config.seed);
  const columns = config.columns || getDefaultColumns();
  const data: GridData = [];

  // Progress logging for large datasets
  const shouldLogProgress = config.rowCount > 10000;
  const logInterval = Math.floor(config.rowCount / 10);

  for (let i = 0; i < config.rowCount; i++) {
    if (shouldLogProgress && i % logInterval === 0) {
      console.log(
        `Generating data: ${Math.floor((i / config.rowCount) * 100)}% complete`
      );
    }

    const cells: Record<string, GridCell> = {};

    for (const column of columns) {
      const value = generator.shouldBeNull(config, column)
        ? null
        : generator.generateValue(column.type, column);

      cells[column.id] = {
        value,
        readonly: false,
      };
    }

    data.push({
      id: i,
      cells,
    });
  }

  if (shouldLogProgress) {
    console.log(
      `✓ Generated ${config.rowCount.toLocaleString()} rows successfully`
    );
  }

  return data;
}

export function generateGridColumns(config: DataColumnConfig[]): GridColumn[] {
  return config.map(col => {
    // Map unsupported types to 'custom'
    let columnType: GridColumn['type'] = 'text';
    switch (col.type) {
      case 'text':
      case 'number':
      case 'boolean':
      case 'date':
        columnType = col.type;
        break;
      default:
        columnType = 'custom';
    }

    return {
      id: col.id,
      title: col.title,
      width: col.width,
      type: columnType,
      sortable: true,
      filterable: true,
      resizable: true,
    };
  });
}

// Predefined column configurations for different scenarios
export function getDefaultColumns(): DataColumnConfig[] {
  return [
    { id: 'id', title: 'ID', type: 'number', width: 80 },
    { id: 'name', title: 'Name', type: 'name', width: 150 },
    { id: 'email', title: 'Email', type: 'email', width: 200 },
    { id: 'age', title: 'Age', type: 'number', width: 80 },
    { id: 'company', title: 'Company', type: 'company', width: 150 },
    { id: 'salary', title: 'Salary', type: 'currency', width: 120 },
    { id: 'active', title: 'Active', type: 'boolean', width: 80 },
  ];
}

export function getEmployeeColumns(): DataColumnConfig[] {
  return [
    { id: 'employeeId', title: 'Employee ID', type: 'number', width: 100 },
    { id: 'name', title: 'Full Name', type: 'name', width: 160 },
    { id: 'email', title: 'Email', type: 'email', width: 220 },
    { id: 'phone', title: 'Phone', type: 'phone', width: 130 },
    {
      id: 'department',
      title: 'Department',
      type: 'text',
      width: 120,
      customGenerator: () => new DataGenerator().generateDepartment(),
    },
    {
      id: 'jobTitle',
      title: 'Job Title',
      type: 'text',
      width: 150,
      customGenerator: () => new DataGenerator().generateJobTitle(),
    },
    { id: 'salary', title: 'Salary', type: 'currency', width: 120 },
    { id: 'startDate', title: 'Start Date', type: 'date', width: 120 },
    { id: 'age', title: 'Age', type: 'number', width: 70 },
    { id: 'active', title: 'Active', type: 'boolean', width: 80 },
  ];
}

export function getSalesColumns(): DataColumnConfig[] {
  return [
    { id: 'orderId', title: 'Order ID', type: 'number', width: 100 },
    { id: 'customer', title: 'Customer', type: 'name', width: 150 },
    { id: 'company', title: 'Company', type: 'company', width: 160 },
    { id: 'email', title: 'Email', type: 'email', width: 200 },
    { id: 'phone', title: 'Phone', type: 'phone', width: 130 },
    { id: 'address', title: 'Address', type: 'address', width: 250 },
    { id: 'orderDate', title: 'Order Date', type: 'date', width: 120 },
    { id: 'amount', title: 'Amount', type: 'currency', width: 120 },
    {
      id: 'status',
      title: 'Status',
      type: 'text',
      width: 100,
      customGenerator: () => new DataGenerator().generateStatus(),
    },
    {
      id: 'priority',
      title: 'Priority',
      type: 'text',
      width: 100,
      customGenerator: () => new DataGenerator().generatePriority(),
    },
  ];
}

export function getPerformanceColumns(): DataColumnConfig[] {
  return [
    { id: 'id', title: 'ID', type: 'number', width: 80 },
    { id: 'name', title: 'Name', type: 'name', width: 140 },
    {
      id: 'score1',
      title: 'Q1 Score',
      type: 'number',
      width: 90,
      customGenerator: () => new DataGenerator().generateScore(),
    },
    {
      id: 'score2',
      title: 'Q2 Score',
      type: 'number',
      width: 90,
      customGenerator: () => new DataGenerator().generateScore(),
    },
    {
      id: 'score3',
      title: 'Q3 Score',
      type: 'number',
      width: 90,
      customGenerator: () => new DataGenerator().generateScore(),
    },
    {
      id: 'score4',
      title: 'Q4 Score',
      type: 'number',
      width: 90,
      customGenerator: () => new DataGenerator().generateScore(),
    },
    {
      id: 'average',
      title: 'Average',
      type: 'number',
      width: 90,
      customGenerator: () => new DataGenerator().generateScore(),
    },
    {
      id: 'department',
      title: 'Department',
      type: 'text',
      width: 120,
      customGenerator: () => new DataGenerator().generateDepartment(),
    },
    { id: 'manager', title: 'Manager', type: 'name', width: 140 },
    {
      id: 'rating',
      title: 'Rating',
      type: 'text',
      width: 80,
      customGenerator: () =>
        ['A', 'B', 'C', 'D'][Math.floor(Math.random() * 4)],
    },
  ];
}

// Quick generators for common scenarios
export function generateEmployeeData(
  rowCount: number,
  seed?: number
): { data: GridData; columns: GridColumn[] } {
  const columnConfig = getEmployeeColumns();
  const data = generateGridData({
    rowCount,
    columns: columnConfig,
    ...(seed !== undefined && { seed }),
    includeNullValues: true,
    nullPercentage: 2,
  });
  const columns = generateGridColumns(columnConfig);

  return { data, columns };
}

export function generateSalesData(
  rowCount: number,
  seed?: number
): { data: GridData; columns: GridColumn[] } {
  const columnConfig = getSalesColumns();
  const data = generateGridData({
    rowCount,
    columns: columnConfig,
    ...(seed !== undefined && { seed }),
    includeNullValues: true,
    nullPercentage: 3,
  });
  const columns = generateGridColumns(columnConfig);

  return { data, columns };
}

export function generatePerformanceData(
  rowCount: number,
  seed?: number
): { data: GridData; columns: GridColumn[] } {
  const columnConfig = getPerformanceColumns();
  const data = generateGridData({
    rowCount,
    columns: columnConfig,
    ...(seed !== undefined && { seed }),
    includeNullValues: false,
  });
  const columns = generateGridColumns(columnConfig);

  return { data, columns };
}

// Utility for benchmarking
export function benchmarkDataGeneration(
  rowCount: number,
  iterations: number = 3
): void {
  console.log(
    `🔄 Benchmarking data generation for ${rowCount.toLocaleString()} rows (${iterations} iterations):`
  );

  const times: number[] = [];

  for (let i = 0; i < iterations; i++) {
    const start = performance.now();
    generateGridData({
      rowCount,
      columns: getDefaultColumns(),
      seed: i,
    });
    const end = performance.now();
    const duration = end - start;
    times.push(duration);
    console.log(`  Iteration ${i + 1}: ${duration.toFixed(2)}ms`);
  }

  const average = times.reduce((sum, time) => sum + time, 0) / times.length;
  const rowsPerSecond = Math.floor(rowCount / (average / 1000));

  console.log(
    `📊 Average: ${average.toFixed(2)}ms (${rowsPerSecond.toLocaleString()} rows/sec)`
  );
}
