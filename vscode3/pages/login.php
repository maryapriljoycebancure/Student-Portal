<?php
require _DIR_ . '/_response.php';

portal_response('login', [
    'message' => 'Login button action endpoint.',
    'redirect' => '../html/index.html',
]);
?>