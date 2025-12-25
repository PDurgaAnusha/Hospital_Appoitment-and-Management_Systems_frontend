[HttpPost("login")]
public IActionResult Login([FromBody] LoginRequest usLog)
{
    var result = _userService.Log(usLog);
    
    if (result == null)
        return Unauthorized("Invalid credentials");
    
    return Ok(new { token = result.Token, role = result.Role });
}