<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<style>
  body  { font-family: DejaVu Sans, sans-serif; font-size: 11px; color: #1F1A1A; margin: 32px; }
  h2    { font-size: 15px; margin: 0 0 4px; color: #8C1C28; }
  p.sub { font-size: 10px; color: #5F5656; margin: 0 0 16px; }
  table { border-collapse: collapse; width: 100%; }
  th    { background: #8C1C28; color: #fff; text-align: left; padding: 6px 10px; font-size: 10px; text-transform: uppercase; letter-spacing: .04em; }
  td    { padding: 5px 10px; border-bottom: 1px solid #F6E1E0; }
  tr:nth-child(even) td { background: #FAF8F6; }
</style>
</head>
<body>
  <h2>{{ $title }}</h2>
  <p class="sub">Generated {{ now()->timezone('Asia/Manila')->format('F j, Y g:i A') }}</p>
  <table>
    @foreach ($rows as $row)
      @if ($loop->first)
        <tr>
          @foreach (array_keys((array) $row) as $head)
            <th>{{ ucfirst(str_replace('_', ' ', $head)) }}</th>
          @endforeach
        </tr>
      @endif
      <tr>
        @foreach ((array) $row as $cell)
          <td>{{ $cell }}</td>
        @endforeach
      </tr>
    @endforeach
  </table>
</body>
</html>
