<?php
require _DIR_ . '/_response.php';

portal_response('logout', [
    'message' => 'Logout button action endpoint.',
    'redirect' => '../html/index.html',
]);
?>