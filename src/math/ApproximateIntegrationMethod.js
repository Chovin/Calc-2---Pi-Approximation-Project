/**
 * Method for approximating the integral of an IntegrationProblem (a function over an interval [a, b]).
 * 
 * Constructor fields:
 *  id, displayName           identifiers in menus / URLs
 *  evaluateFunction          (IntegrationProblem, n) => approximate integral
 *  functionLatex             LaTeX representation of the approximation formula
 *  errorBoundsFunction       (IntegrationProblem, absoluteError) => error bounds function. returns n which guaranteed approximation is within error bounds
 *  errorBoundsFunctionLatex  LaTeX representation of the error bounds formula
 *  getCantEvaluateReason     optional (problem, n) => string | null. A string is the reason this method
 *                            can't run on that problem with that n. null means it can.
 */

export class ApproximateIntegrationMethod {
  constructor({
    id,
    displayName,
    evaluateFunction,
    functionLatex,
    errorBoundsFunction,
    errorBoundsFunctionLatex,
    getCantEvaluateReason = (p, n) => null,
  }) {
    if (typeof evaluateFunction !== 'function') {
      throw new ApproximateIntegrationMethodError(id, `evaluateFunction must be a function`)
    }
    if (typeof errorBoundsFunction !== 'function') {
      throw new ApproximateIntegrationMethodError(id, `errorBoundsFunction must be a function`)
    }

    const justEvaluate = evaluateFunction
    const checkAndEvaluate = (p, n) => {
      const cantEvaluateReason = getCantEvaluateReason(p, n)
      if (cantEvaluateReason) {
        throw new ApproximateIntegrationMethodCantEvaluateError(id, n, cantEvaluateReason)
      }
      return justEvaluate(p, n)
    }

    Object.assign(this, {
      id, displayName, 
      evaluateFunction: checkAndEvaluate, functionLatex,
      errorBoundsFunction, errorBoundsFunctionLatex, 
      getCantEvaluateReason,
    })
    Object.freeze(this)
  }
}

export class ApproximateIntegrationMethodError extends Error {
  constructor(methodOrID, msg, options) {
    const method = methodOrID?.id && methodOrID || {id: methodOrID}
    msg = `ApproximateIntegrationMethod ${method.id}: ${msg}`
    super(msg, options)
    this.name = this.constructor.name
    this.method = method
  }
}

export class ApproximateIntegrationMethodCantEvaluateError extends ApproximateIntegrationMethodError {
  constructor(methodOrID, n, reason, options) {
    super(methodOrID, `cannot evaluate with n = ${n}: ${reason || 'no reason given'}`, options)
    this.name = this.constructor.name
    this.n = n
    this.reason = reason
  }
}
