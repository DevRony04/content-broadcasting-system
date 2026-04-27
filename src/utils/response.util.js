/**
 * Standard API response helpers.
 * Every response from the CBS API passes through one of these
 * to guarantee a uniform { success, data/error, message } envelope.
 */

/**
 * Send a successful JSON response.
 * @param {import('express').Response} res
 * @param {object|null}  data     Payload to return
 * @param {string}       message  Human-readable message
 * @param {number}       status   HTTP status code (default 200)
 */
export const sendSuccess = (res, data = null, message = 'OK', status = 200) => {
  return res.status(status).json({
    success: true,
    data,
    message,
  });
};

/**
 * Send an error JSON response.
 * @param {import('express').Response} res
 * @param {string} message  Human-readable message
 * @param {string} error    Machine-readable error key / short description
 * @param {number} status   HTTP status code (default 400)
 */
export const sendError = (res, message = 'Something went wrong', error = 'ERROR', status = 400) => {
  return res.status(status).json({
    success: false,
    error,
    message,
  });
};
