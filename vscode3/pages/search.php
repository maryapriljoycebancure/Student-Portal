<?php
require _DIR_ . '/_response.php';

$query = $_GET['q'] ?? '';

portal_response('search', [
    'query' => $query,
]);
?>