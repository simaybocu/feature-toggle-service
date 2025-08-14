export class FeatureReqDto {
  constructor(props: Partial<FeatureReqDto>) {
    Object.assign(this, props);
  }

  validate() {
    const errors: string[] = [];

    if (this.tenant && typeof this.tenant !== 'string') {
      errors.push("'tenant' must be a string.");
    }
    if (this.env && typeof this.env !== 'string') {
      errors.push("'env' must be a string.");
    }
    if (this.page !== undefined && (isNaN(this.page) || this.page <= 0)) {
      errors.push("'page' must be a positive number.");
    }
    if (this.limit !== undefined && (isNaN(this.limit) || this.limit <= 0)) {
      errors.push("'limit' must be a positive number.");
    }

    return errors;
  }
    
  tenant: string;
  env: string;
  page?: number = 1;
  limit?: number = 20;
}