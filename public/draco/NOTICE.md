# Draco decoder notice

The decoder files in this directory are compiled builds of
[Google Draco](https://github.com/google/draco), distributed under the
[Apache License 2.0](https://github.com/google/draco/blob/master/LICENSE).

They are vendored from the `three` package so the portfolio can decode its
Draco-compressed glTF model without loading executable code from a third-party
CDN at runtime.
