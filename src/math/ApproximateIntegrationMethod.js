/**
 * Method for approximating the integral of an IntegrationProblem (a function over an interval [a, b]).
 * 
 * Constructor fields:
 *  id, displayName           identifiers in menus / URLs
 *  evaluateFunction          (IntegrationProblem, n) => approximate integral
 *  functionLatex             LaTeX representation of the approximation formula
 *  errorBoundsFunction       (IntegrationProblem, absoluteError) => error bounds function. returns n which guaranteed approximation is within error bounds
 *  errorBoundsFunctionLatex  LaTeX representation of the error bounds formula
 *  canEvaluate               (n) => boolean indicating if the method can be evaluated with n
 *  cantEvaluateReason        optional: reason why the method cannot be evaluated with n
 */

class ApproximateIntegrationMethod {
  constructor({
    id,
    displayName,
    evaluateFunction,
    functionLatex,
    errorBoundsFunction,
    errorBoundsFunctionLatex,
    canEvaluate = (n) => true,
  }) {
    if (typeof evaluateFunction !== 'function') {
      throw new ApproximateIntegrationMethodError(id, `evaluateFunction must be a function for ${id}`)
    }
    if (typeof errorBoundsFunction !== 'function') {
      throw new ApproximateIntegrationMethodError(id, `errorBoundsFunction must be a function for ${id}`)
    }

    evaluateFunction = (p, n) => {
      if (!canEvaluate(n)) {
        throw new ApproximateIntegrationMethodError(id, `cannot evaluate ${id} with n = ${n}`)
      }
      return evaluateFunction(p, n)
    }

    Object.assign(this, {
      id, displayName, evaluateFunction, functionLatex,
      errorBoundsFunction, errorBoundsFunctionLatex, 
      canEvaluate,
    })
    Object.freeze(this)
  }
}

class ApproximateIntegrationMethodError extends Error {
  constructor(methodOrID, msg, options) {
    const method = methodOrID?.id && methodOrID || {id: methodOrID}
    msg = `ApproximateIntegrationMethod ${method.id}: ${msg}`
    super(msg, options)
    this.name = this.constructor.name
    this.method = method
  }
}

class ApproximateIntegrationMethodCantEvaluateError extends Error {
  constructor(method, n, options) {
    msg = `ApproximateIntegrationMethodCantEvaluateError ${method.id} (on n = ${n}): ${method.cantEvaluateReason || 'no reason given'}`
    super(msg, options)
    this.name = this.constructor.name
    this.method = method
  }
}
