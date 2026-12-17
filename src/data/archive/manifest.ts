// GENERATED FILE - do not edit by hand.

export interface ProvenanceRecord {
  sourceUrl: string;
  sourceName: string;
  rightsHolder: string;
  permission: 'public-domain' | 'permission-granted' | 'archival-copy' | 'fictional';
  retrievedAt: string;
  sha256: string;
  status: 'historical' | 'fictional' | 'reconstruction';
  notes?: string;
}

export interface ArchiveDocEntry {
  id: string;
  path: string;
  collection: 'PHRACK' | 'LOD' | 'PRIVATELINE' | 'TEXTFILE' | 'OTHER';
  issue?: number;
  volume?: number;
  year?: number;
  title: string;
  byteSize: number;
  provenance: ProvenanceRecord;
  redaction: 'none' | 'emails' | 'emails-and-numbers';
  tags: string[];
}

export const ARCHIVE_MANIFEST: ArchiveDocEntry[] = [
  {
    "id": "lod-1",
    "path": "LOD/lod-1.txt",
    "collection": "LOD",
    "issue": 1,
    "volume": 1,
    "year": 1987,
    "title": "LOD/H Technical Journal Issue 1",
    "byteSize": 217850,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "5de2a857995acc1468718434646f9ecd3a1561f5a6b03d5a76062000983c68b9",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "lod"
    ]
  },
  {
    "id": "lod-2",
    "path": "LOD/lod-2.txt",
    "collection": "LOD",
    "issue": 2,
    "volume": 1,
    "year": 1987,
    "title": "LOD/H Technical Journal Issue 2",
    "byteSize": 171088,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "209f7a8bddae9c13a8c9435f9571baf6147b4eec7656f31eee653e2cb977449f",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "lod"
    ]
  },
  {
    "id": "lod-3",
    "path": "LOD/lod-3.txt",
    "collection": "LOD",
    "issue": 3,
    "volume": 1,
    "year": 1988,
    "title": "LOD/H Technical Journal Issue 3",
    "byteSize": 171582,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "5221635e09f749812c8b6010769f54f45733db60a9a865994cbf88d1a78108df",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "lod"
    ]
  },
  {
    "id": "lod-4",
    "path": "LOD/lod-4.txt",
    "collection": "LOD",
    "issue": 4,
    "volume": 1,
    "year": 1990,
    "title": "LOD/H Technical Journal Issue 4",
    "byteSize": 263660,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "dfcb2691fd0515a78ce7f27d563cedeeeaaea0a64539c661c4ddaa34bd245e55",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "lod"
    ]
  },
  {
    "id": "lod-5",
    "path": "LOD/lod-5.txt",
    "collection": "LOD",
    "issue": 5,
    "volume": 1,
    "year": 1993,
    "title": "LOD/H Technical Journal Issue 5",
    "byteSize": 207422,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "e148dafd8312d667ede7b1edb4d7097a938bb6c03ad79e6653c4ea28efc1f4a9",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "lod"
    ]
  },
  {
    "id": "zooid-0",
    "path": "LOD/zooid0.txt",
    "collection": "LOD",
    "year": 1993,
    "title": "Zooid 0",
    "byteSize": 6521,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "27cf9b94a5c0b8268ebabff6a6724879cf6e661d9dd71ad0bf8ee04a05704595",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "lod"
    ]
  },
  {
    "id": "zooid-1",
    "path": "LOD/zooid1.txt",
    "collection": "LOD",
    "year": 1993,
    "title": "Zooid 1",
    "byteSize": 4459,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "857cac50be2ed84c845da1f372eb4b141e11d2c2bb8d182b9283a121c2d536dc",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "lod"
    ]
  },
  {
    "id": "zooid-2",
    "path": "LOD/zooid2.txt",
    "collection": "LOD",
    "year": 1993,
    "title": "Zooid 2",
    "byteSize": 3769,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "ea186832682b594752336cff0c194899d2006797f0b75e058e505f46d882b5d9",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "lod"
    ]
  },
  {
    "id": "zooid-3",
    "path": "LOD/zooid3.txt",
    "collection": "LOD",
    "year": 1993,
    "title": "Zooid 3",
    "byteSize": 9121,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "0e8c92cb95c02b8a2dde2f8dcc526814ad60c652e98ce070f6037c1051e5a89b",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "lod"
    ]
  },
  {
    "id": "phrack-01",
    "path": "PHRACK/PHRACK-1.txt",
    "collection": "PHRACK",
    "issue": 1,
    "volume": 1,
    "year": 1985,
    "title": "Phrack Issue 1",
    "byteSize": 29884,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/1/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "905dce787c1ea27e0ebd611ea33fc0103b0d37d69a14697297900d86b04e783e",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-11",
    "path": "PHRACK/PHRACK-11.txt",
    "collection": "PHRACK",
    "issue": 11,
    "volume": 2,
    "year": 1987,
    "title": "Phrack Issue 11",
    "byteSize": 124368,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/11/index-to-phrack-eleven.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "881147db9ab1bf9774ef4d538cf824fdd00ec659fc59b3cfe1da10933ea16e5f",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-12",
    "path": "PHRACK/PHRACK-12.txt",
    "collection": "PHRACK",
    "issue": 12,
    "volume": 2,
    "year": 1987,
    "title": "Phrack Issue 12",
    "byteSize": 116211,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/12/index-of-phrack-12.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "b73856199c7b69f9725c4ba7c7c93e1f840215f50d82e9d4c7278983d9d32937",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-13",
    "path": "PHRACK/PHRACK-13.txt",
    "collection": "PHRACK",
    "issue": 13,
    "volume": 2,
    "year": 1987,
    "title": "Phrack Issue 13",
    "byteSize": 94134,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/13/phrack-xiii-index.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "14f47cc21a9dad75a69e35796c0c20ad9cad6b0181d19cae99de3dfcb15786f4",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-14",
    "path": "PHRACK/PHRACK-14.txt",
    "collection": "PHRACK",
    "issue": 14,
    "volume": 2,
    "year": 1987,
    "title": "Phrack Issue 14",
    "byteSize": 101982,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/14/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "36e5e19cf5842ad94767ecdc5747d83ad05dc036818a8baa7e54466ba9ebd9d2",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-15",
    "path": "PHRACK/PHRACK-15.txt",
    "collection": "PHRACK",
    "issue": 15,
    "volume": 2,
    "year": 1987,
    "title": "Phrack Issue 15",
    "byteSize": 70503,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/15/phrack-xv-intro.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "379a248a469470f8a08a5585fe32aa9f6fe25c95f2ac2fabfedc594208ea6370",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-16",
    "path": "PHRACK/PHRACK-16.txt",
    "collection": "PHRACK",
    "issue": 16,
    "volume": 2,
    "year": 1987,
    "title": "Phrack Issue 16",
    "byteSize": 65567,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/16/phrack-16-intro.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "37329c77c9bac423f53f883e24eb67d66371d91bdd6b37c8c0e69f3f24209b26",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-17",
    "path": "PHRACK/PHRACK-17.txt",
    "collection": "PHRACK",
    "issue": 17,
    "volume": 2,
    "year": 1988,
    "title": "Phrack Issue 17",
    "byteSize": 133126,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/17/phrack-xvii-introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "4d7d64a7e4ba407651665f964b78526f00fa9a40f8482286e8fd15a62e08d1e7",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-18",
    "path": "PHRACK/PHRACK-18.txt",
    "collection": "PHRACK",
    "issue": 18,
    "volume": 2,
    "year": 1988,
    "title": "Phrack Issue 18",
    "byteSize": 150379,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/18/index-of-phrack-18.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "b102580d5d4c45a338c336c57003efd86bfe9c8e7dad8797c64f94e6effc36fc",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-19",
    "path": "PHRACK/PHRACK-19.txt",
    "collection": "PHRACK",
    "issue": 19,
    "volume": 2,
    "year": 1988,
    "title": "Phrack Issue 19",
    "byteSize": 75559,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/19/phrack-inc-index.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "f237f567fc7c2874f1ee3e326dd453d23a9731cfba824165bae283d3c11d2513",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-02",
    "path": "PHRACK/PHRACK-2.txt",
    "collection": "PHRACK",
    "issue": 2,
    "volume": 1,
    "year": 1986,
    "title": "Phrack Issue 2",
    "byteSize": 56528,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/2/phrack-inc-index.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "b4287256f937739978c2cad6e86b9b9ccd85be86a04a085bd3581dee60464727",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-20",
    "path": "PHRACK/PHRACK-20.txt",
    "collection": "PHRACK",
    "issue": 20,
    "volume": 2,
    "year": 1988,
    "title": "Phrack Issue 20",
    "byteSize": 331704,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/20/phrack-xx-index.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "b35ad79312a863d15ac2583cf6f89d1391a7ffef98833817342d48212cf5c77c",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-21",
    "path": "PHRACK/PHRACK-21.txt",
    "collection": "PHRACK",
    "issue": 21,
    "volume": 2,
    "year": 1988,
    "title": "Phrack Issue 21",
    "byteSize": 242732,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/21/index-1.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "67f8388fb94c7cfd14e0e7a9898484fb31433f2724d7d08b0d4f2314714fff66",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-22",
    "path": "PHRACK/PHRACK-22.txt",
    "collection": "PHRACK",
    "issue": 22,
    "volume": 2,
    "year": 1988,
    "title": "Phrack Issue 22",
    "byteSize": 261194,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/22/index-1.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "bcf63d53dd2445b8dee176cbffa5df19db2814515426337f4be582df85107ba2",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-23",
    "path": "PHRACK/PHRACK-23.txt",
    "collection": "PHRACK",
    "issue": 23,
    "volume": 2,
    "year": 1989,
    "title": "Phrack Issue 23",
    "byteSize": 178538,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/23/phrack-inc-xxiii-index.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "0aa2ffef9897464b6d42a3741b4e528cf5893bb2011f6dbbf9785756100ba717",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-24",
    "path": "PHRACK/PHRACK-24.txt",
    "collection": "PHRACK",
    "issue": 24,
    "volume": 2,
    "year": 1989,
    "title": "Phrack Issue 24",
    "byteSize": 214730,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/24/phrack-inc-xxiv-index.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "0a2da7fdf56dbd42b4909a2fd25dfb82bad86f174ec35c59fc0f71aab192aa0b",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-25",
    "path": "PHRACK/PHRACK-25.txt",
    "collection": "PHRACK",
    "issue": 25,
    "volume": 3,
    "year": 1989,
    "title": "Phrack Issue 25",
    "byteSize": 199406,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/25/phrack-inc-xxv-index.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "a1886b825ae4292bdd227955961998b621d7c7f0d3db9d8b3792672efad9ea0c",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-26",
    "path": "PHRACK/PHRACK-26.txt",
    "collection": "PHRACK",
    "issue": 26,
    "volume": 3,
    "year": 1989,
    "title": "Phrack Issue 26",
    "byteSize": 224032,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/26/phrack-inc-xxvi-index.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "5c4bd6485b5950e6bc2be5a532334354eb35854b97fc1e1d20b3fe60b50ab773",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-27",
    "path": "PHRACK/PHRACK-27.txt",
    "collection": "PHRACK",
    "issue": 27,
    "volume": 3,
    "year": 1989,
    "title": "Phrack Issue 27",
    "byteSize": 301312,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/27/phrack-inc-xxvii-index.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "283796bbefb444c3a178d7fb05f11bfe2d9823dd1c9c90182b559ac49c0c53ca",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-28",
    "path": "PHRACK/PHRACK-28.txt",
    "collection": "PHRACK",
    "issue": 28,
    "volume": 3,
    "year": 1989,
    "title": "Phrack Issue 28",
    "byteSize": 237299,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/28/phrack-inc-xxviii-index.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "013fb25de810b4abb9426f716afc25c811a064a26abc4f50a9bcfd4232c0299b",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-29",
    "path": "PHRACK/PHRACK-29.txt",
    "collection": "PHRACK",
    "issue": 29,
    "volume": 3,
    "year": 1989,
    "title": "Phrack Issue 29",
    "byteSize": 241125,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/29/phrack-inc-xxix-index.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "c3f89d4e44247310e46146a8826eb07ccec8d4552416fa2f6d18ffe03c6c9535",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-03",
    "path": "PHRACK/PHRACK-3.txt",
    "collection": "PHRACK",
    "issue": 3,
    "volume": 1,
    "year": 1986,
    "title": "Phrack Issue 3",
    "byteSize": 60064,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/3/index-1.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "b56fbb80538a2612c3f9f078779fcfd8f5542d4adefddaeef777a59dfdc08bbb",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-30",
    "path": "PHRACK/PHRACK-30.txt",
    "collection": "PHRACK",
    "issue": 30,
    "volume": 3,
    "year": 1989,
    "title": "Phrack Issue 30",
    "byteSize": 225640,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/30/phrack-inc-xxx-index.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "3f065f3eab102f3d31e7789edd42c52a57229bf56d84a800941c24f8e97857fc",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-31",
    "path": "PHRACK/PHRACK-31.txt",
    "collection": "PHRACK",
    "issue": 31,
    "volume": 3,
    "year": 1990,
    "title": "Phrack Issue 31",
    "byteSize": 170410,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/31/introduction-to-phrack-31.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "c668e53bb9d90307cf89453cc33ea50fe55f6b877c64e682f2e9b87751e43d6f",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-32",
    "path": "PHRACK/PHRACK-32.txt",
    "collection": "PHRACK",
    "issue": 32,
    "volume": 3,
    "year": 1990,
    "title": "Phrack Issue 32",
    "byteSize": 344834,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/32/phrack-classic-xxxii-index.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "7fc2eb52e718047572da35d5ada3ca491ac11a110034b26cd8793c460f81ba71",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-33",
    "path": "PHRACK/PHRACK-33.txt",
    "collection": "PHRACK",
    "issue": 33,
    "volume": 3,
    "year": 1991,
    "title": "Phrack Issue 33",
    "byteSize": 225755,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/33/introduction-to-phrack-33.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "121bbc76e1d1cfa9f115516116fab59aaf15e891e01f462d8187231d638db59e",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-34",
    "path": "PHRACK/PHRACK-34.txt",
    "collection": "PHRACK",
    "issue": 34,
    "volume": 3,
    "year": 1991,
    "title": "Phrack Issue 34",
    "byteSize": 158794,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/34/introduction-to-phrack-34.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "ff3fa9d367c6547ea3866e151353b0c3e0e27a607f9f0555f23f6603df5ca476",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-35",
    "path": "PHRACK/PHRACK-35.txt",
    "collection": "PHRACK",
    "issue": 35,
    "volume": 3,
    "year": 1991,
    "title": "Phrack Issue 35",
    "byteSize": 402832,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/35/introduction-to-phrack-34.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "52ec20eace322fcffc6cab80a67bbb6fea4ea7d261d1ab4bd0ffbfcdbc3f0214",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-36",
    "path": "PHRACK/PHRACK-36.txt",
    "collection": "PHRACK",
    "issue": 36,
    "volume": 3,
    "year": 1991,
    "title": "Phrack Issue 36",
    "byteSize": 191301,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/36/introduction-to-diet-phrack-36.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "34b9936a8fc008d4a3b80216b285bf81f50f716caf949fb999c36b78aba9683e",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-37",
    "path": "PHRACK/PHRACK-37.txt",
    "collection": "PHRACK",
    "issue": 37,
    "volume": 4,
    "year": 1992,
    "title": "Phrack Issue 37",
    "byteSize": 351724,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/37/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "62a552469ca60c4753fff2f279305dc1fdd866e606b78d5940b94e3b2eb5ff7a",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-38",
    "path": "PHRACK/PHRACK-38.txt",
    "collection": "PHRACK",
    "issue": 38,
    "volume": 4,
    "year": 1992,
    "title": "Phrack Issue 38",
    "byteSize": 373373,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/38/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "7f2bdf3533a1e8d383d1f2ae18efd0c22534a9c485aafaae70952b2bdee2173e",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-39",
    "path": "PHRACK/PHRACK-39.txt",
    "collection": "PHRACK",
    "issue": 39,
    "volume": 4,
    "year": 1992,
    "title": "Phrack Issue 39",
    "byteSize": 325829,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/39/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "ca86bc641b24f01dde1fb5aa55f9c4c1a57377e3eb8618134feabb42c93395d2",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-04",
    "path": "PHRACK/PHRACK-4.txt",
    "collection": "PHRACK",
    "issue": 4,
    "volume": 1,
    "year": 1986,
    "title": "Phrack Issue 4",
    "byteSize": 95280,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/4/phrack-pro-phile.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "5d8766fe605bacaa503f58770b9985b6386fbadfe5902a964fd16ce81c59f136",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-40",
    "path": "PHRACK/PHRACK-40.txt",
    "collection": "PHRACK",
    "issue": 40,
    "volume": 4,
    "year": 1992,
    "title": "Phrack Issue 40",
    "byteSize": 714843,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/40/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "4e7aca0927bbbfc3b66e8b28ed8d61dc8833ecb3c1bbbbd03a8d4d54101faaa8",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-41",
    "path": "PHRACK/PHRACK-41.txt",
    "collection": "PHRACK",
    "issue": 41,
    "volume": 4,
    "year": 1992,
    "title": "Phrack Issue 41",
    "byteSize": 363813,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/41/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "e8b9d0b9263896c9a76cab2cab2ac15838ba39a48ad503683a46cbd179e2e32d",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-42",
    "path": "PHRACK/PHRACK-42.txt",
    "collection": "PHRACK",
    "issue": 42,
    "volume": 4,
    "year": 1993,
    "title": "Phrack Issue 42",
    "byteSize": 476565,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/42/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "f2f8d6e58bfc4841b2859f7cf5a57ec9e419cf1348e94d80b2cf5a02eefcc813",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-43",
    "path": "PHRACK/PHRACK-43.txt",
    "collection": "PHRACK",
    "issue": 43,
    "volume": 4,
    "year": 1993,
    "title": "Phrack Issue 43",
    "byteSize": 1154199,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/43/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "af2acac54e81e9eab764de7831cd6e30972a6ff76d4bb843f7c6a2e8a277e433",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-44",
    "path": "PHRACK/PHRACK-44.txt",
    "collection": "PHRACK",
    "issue": 44,
    "volume": 4,
    "year": 1993,
    "title": "Phrack Issue 44",
    "byteSize": 882894,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/44/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "5b0cbdf6560e595fb99c34e57cfcffcc23bf099ebe8d89776a7fdce590a83745",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-45",
    "path": "PHRACK/PHRACK-45.txt",
    "collection": "PHRACK",
    "issue": 45,
    "volume": 5,
    "year": 1994,
    "title": "Phrack Issue 45",
    "byteSize": 903374,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/45/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "26e73b7fb007bf8d5c1f711b99a8f35da3c75499ea8a80d0458aec92415c62ae",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-46",
    "path": "PHRACK/PHRACK-46.txt",
    "collection": "PHRACK",
    "issue": 46,
    "volume": 5,
    "year": 1994,
    "title": "Phrack Issue 46",
    "byteSize": 998107,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/46/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "87236ba5f5f0ad66f384a62cc38355db51d62d39d88ec25a190ae0957fb81d4b",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-47",
    "path": "PHRACK/PHRACK-47.txt",
    "collection": "PHRACK",
    "issue": 47,
    "volume": 6,
    "year": 1995,
    "title": "Phrack Issue 47",
    "byteSize": 807317,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/47/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "4bd6942a142d70b772480214f70c5b379cc7a90dbfeab1a5a26fb85c0501304c",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-48",
    "path": "PHRACK/PHRACK-48.txt",
    "collection": "PHRACK",
    "issue": 48,
    "volume": 7,
    "year": 1996,
    "title": "Phrack Issue 48",
    "byteSize": 633640,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/48/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "f81b9192fb898f3b5be34937dacd41765f56bd36ebf23f2a05ac3476856cf621",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-49",
    "path": "PHRACK/PHRACK-49.txt",
    "collection": "PHRACK",
    "issue": 49,
    "volume": 7,
    "year": 1996,
    "title": "Phrack Issue 49",
    "byteSize": 580213,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/49/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "03402a60187c587e7dfbb615956d21b70421169dd6f97c9c9406c72e088f413c",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-05",
    "path": "PHRACK/PHRACK-5.txt",
    "collection": "PHRACK",
    "issue": 5,
    "volume": 1,
    "year": 1986,
    "title": "Phrack Issue 5",
    "byteSize": 125656,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/5/phrack-v-intro.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "7b2c78b592069c17bd542af8013406674f3c3dc6cde1a3adb91c0d7b8818a268",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-50",
    "path": "PHRACK/PHRACK-50.txt",
    "collection": "PHRACK",
    "issue": 50,
    "volume": 7,
    "year": 1997,
    "title": "Phrack Issue 50",
    "byteSize": 530028,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/50/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "34e168725411880af289f7ff889887a6005a5c1a985487fcb5a8be951b00ea62",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-51",
    "path": "PHRACK/PHRACK-51.txt",
    "collection": "PHRACK",
    "issue": 51,
    "volume": 7,
    "year": 1997,
    "title": "Phrack Issue 51",
    "byteSize": 739468,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/51/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "d6afec4c56dad2052070e73fc6e9964369885c92ee2bd46047afa9a031535fcb",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-52",
    "path": "PHRACK/PHRACK-52.txt",
    "collection": "PHRACK",
    "issue": 52,
    "volume": 8,
    "year": 1998,
    "title": "Phrack Issue 52",
    "byteSize": 693019,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/52/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "455aada32168987ffe306bf0e9fd7fc34b50876a8ada47a68523f60489e864fc",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-53",
    "path": "PHRACK/PHRACK-53.txt",
    "collection": "PHRACK",
    "issue": 53,
    "volume": 8,
    "year": 1998,
    "title": "Phrack Issue 53",
    "byteSize": 481847,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/53/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "28474dfa079f247b7a5425847d399a65241bbe817e97130da752bb8859d146bf",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-54",
    "path": "PHRACK/PHRACK-54.txt",
    "collection": "PHRACK",
    "issue": 54,
    "volume": 8,
    "year": 1998,
    "title": "Phrack Issue 54",
    "byteSize": 490164,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/54/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "0e68e8cfc7afec0c8b2e23645bc933b2c54bf4b93dc7279e5736b87464d15742",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-55",
    "path": "PHRACK/PHRACK-55.txt",
    "collection": "PHRACK",
    "issue": 55,
    "volume": 9,
    "year": 1999,
    "title": "Phrack Issue 55",
    "byteSize": 720718,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/55/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "6ea4d8bd04ec913548b9bb912d11a3b4696cc5d73a8d3a7520f4a57ad0cf031d",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-56",
    "path": "PHRACK/PHRACK-56.txt",
    "collection": "PHRACK",
    "issue": 56,
    "volume": 10,
    "year": 2000,
    "title": "Phrack Issue 56",
    "byteSize": 495159,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/56/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "dc4a9ae61e3bbd93847971fd559aebce6bc5380fec2f5180a19716073f149a18",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-57",
    "path": "PHRACK/PHRACK-57.txt",
    "collection": "PHRACK",
    "issue": 57,
    "volume": 11,
    "year": 2001,
    "title": "Phrack Issue 57",
    "byteSize": 511967,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/57/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "607ed1123c0a9c77443e85b370ab002b3d948ae3bde42eb822eed8317ce70841",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-58",
    "path": "PHRACK/PHRACK-58.txt",
    "collection": "PHRACK",
    "issue": 58,
    "volume": 11,
    "year": 2001,
    "title": "Phrack Issue 58",
    "byteSize": 549903,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/58/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "a2df0c7d4ce2cd9478ead89c75f85022678e2ac9c92e0b36581608988325b355",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-59",
    "path": "PHRACK/PHRACK-59.txt",
    "collection": "PHRACK",
    "issue": 59,
    "volume": 11,
    "year": 2002,
    "title": "Phrack Issue 59",
    "byteSize": 799705,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/59/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "a56366f3f7f42c5cb8fee89f6cafe76a252aae782c58c88013124c1b3aa6ebe9",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-06",
    "path": "PHRACK/PHRACK-6.txt",
    "collection": "PHRACK",
    "issue": 6,
    "volume": 1,
    "year": 1986,
    "title": "Phrack Issue 6",
    "byteSize": 279829,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/6/index-1.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "7203e4c2618fac0f2edda98530e434cf4c2ead6a2770ffefb0bd952deeabdf15",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-60",
    "path": "PHRACK/PHRACK-60.txt",
    "collection": "PHRACK",
    "issue": 60,
    "volume": 11,
    "year": 2002,
    "title": "Phrack Issue 60",
    "byteSize": 747637,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/60/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "bedfabc7dfba8f534b75f85fd90ba509f1d7550800270acf016e7bcb46628470",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-61",
    "path": "PHRACK/PHRACK-61.txt",
    "collection": "PHRACK",
    "issue": 61,
    "volume": 11,
    "year": 2003,
    "title": "Phrack Issue 61",
    "byteSize": 819562,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/61/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "f04fcd6122e18a57e2791131a507cbea7fed87aa3c28962f3ff4b0163a22e72d",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-62",
    "path": "PHRACK/PHRACK-62.txt",
    "collection": "PHRACK",
    "issue": 62,
    "volume": 11,
    "year": 2004,
    "title": "Phrack Issue 62",
    "byteSize": 918446,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/62/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "27f7056b13b0dcdf25fccaedad4c6dcc546e0ad2b9591528c802597d03e33bf7",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-63",
    "path": "PHRACK/PHRACK-63.txt",
    "collection": "PHRACK",
    "issue": 63,
    "volume": 11,
    "year": 2005,
    "title": "Phrack Issue 63",
    "byteSize": 1196908,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/63/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "ce9579e9704e28abaf85bde2fea36b24e4d9753c1506ddcf12f9f20509f523a9",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-64",
    "path": "PHRACK/PHRACK-64.txt",
    "collection": "PHRACK",
    "issue": 64,
    "volume": 12,
    "year": 2007,
    "title": "Phrack Issue 64",
    "byteSize": 1059768,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/64/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "2fc2bf515f1c63c430bdf001db5b0bb3b8c4f65003671e1c237f5814022ae2d8",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-65",
    "path": "PHRACK/PHRACK-65.txt",
    "collection": "PHRACK",
    "issue": 65,
    "volume": 12,
    "year": 2008,
    "title": "Phrack Issue 65",
    "byteSize": 2038706,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/65/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "dab20c0e662fcca881ef1cedec824fcc975b66c2997874544ec9ed2f798f1128",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-66",
    "path": "PHRACK/PHRACK-66.txt",
    "collection": "PHRACK",
    "issue": 66,
    "volume": 13,
    "year": 2009,
    "title": "Phrack Issue 66",
    "byteSize": 1184755,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/66/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "9ec15a6265f413345294806aec741e97058746bdaff4a28806ecb35b23fd33f8",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-67",
    "path": "PHRACK/PHRACK-67.txt",
    "collection": "PHRACK",
    "issue": 67,
    "volume": 14,
    "year": 2010,
    "title": "Phrack Issue 67",
    "byteSize": 3051133,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/67/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "6e883c71c016a71dc2add946c237959f7140c85750acb87896e3fa63a50e95a9",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-68",
    "path": "PHRACK/PHRACK-68.txt",
    "collection": "PHRACK",
    "issue": 68,
    "volume": 14,
    "year": 2012,
    "title": "Phrack Issue 68",
    "byteSize": 3134730,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/68/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "76b87a9ab8f5656ff3d221d8df09486508c837c5be0c5fd5c6735747b73c412e",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-69",
    "path": "PHRACK/PHRACK-69.txt",
    "collection": "PHRACK",
    "issue": 69,
    "volume": 15,
    "year": 2016,
    "title": "Phrack Issue 69",
    "byteSize": 2661059,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/69/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "e7bcc54da107d02f38e6c3ce928f2d65c942ca1e96c18753d8c755858ff49f8e",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-07",
    "path": "PHRACK/PHRACK-7.txt",
    "collection": "PHRACK",
    "issue": 7,
    "volume": 1,
    "year": 1986,
    "title": "Phrack Issue 7",
    "byteSize": 96958,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/7/introindex.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "2f213f9b4c589d534713f7d434f9c8393ee780346ad150940d0e7ef5ddacb432",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-70",
    "path": "PHRACK/PHRACK-70.txt",
    "collection": "PHRACK",
    "issue": 70,
    "volume": 16,
    "year": 2021,
    "title": "Phrack Issue 70",
    "byteSize": 1548640,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/70/introduction.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "6191aaf4fd36ee22324668aad7585afe87e5d75056aa8388dbaa126ff27a4beb",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-71",
    "path": "PHRACK/PHRACK-71.txt",
    "collection": "PHRACK",
    "issue": 71,
    "volume": 16,
    "year": 2024,
    "title": "Phrack Issue 71",
    "byteSize": 17987973,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/71/introduction_md.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "2aa9a242ef463c4b4e8ba72a2dd3ea21bc5e23b6005226d4cea42231753e7649",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-72",
    "path": "PHRACK/PHRACK-72.txt",
    "collection": "PHRACK",
    "issue": 72,
    "volume": 16,
    "year": 2025,
    "title": "Phrack Issue 72",
    "byteSize": 1688548,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/72/introduction_md.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "c3a2d625904c6d281c88cf4279caac893e5b3cf0e20f541630bee3e5061e0bd0",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-73",
    "path": "PHRACK/PHRACK-73.txt",
    "collection": "PHRACK",
    "issue": 73,
    "volume": 16,
    "year": 2026,
    "title": "Phrack Issue 73",
    "byteSize": 1925237,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/73/introduction_md.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "fcf4573ca9a9af599b3d4694ce51071fcdd9c91caa4c94a7f0c01ef9579c2018",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-08",
    "path": "PHRACK/PHRACK-8.txt",
    "collection": "PHRACK",
    "issue": 8,
    "volume": 1,
    "year": 1986,
    "title": "Phrack Issue 8",
    "byteSize": 112720,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/8/phrack-inc-index.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "7bf609d4f5e1169ae149967af1a60e22b3854a36396262f318b5e651d337a6eb",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-09",
    "path": "PHRACK/PHRACK-9.txt",
    "collection": "PHRACK",
    "issue": 9,
    "volume": 1,
    "year": 1986,
    "title": "Phrack Issue 9",
    "byteSize": 96328,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/9/introduction-to-phrack-inc-issue-nine.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "2ad78e232d64bb1b3be51e5b0e82afc2abeb85982b4ab3439566cc9f774098de",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "phrack-10",
    "path": "PHRACK/PHRACK10.txt",
    "collection": "PHRACK",
    "issue": 10,
    "volume": 2,
    "year": 1987,
    "title": "Phrack Issue 10",
    "byteSize": 88353,
    "provenance": {
      "sourceUrl": "https://phrack.org/issues/10/introduction-to-phrack-10.html",
      "sourceName": "Phrack",
      "rightsHolder": "Phrack",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "a6a8f359edf0eeae943856468db07e166663c24a48b8a685491316e29e5ed79e",
      "status": "historical",
      "notes": "Period document archived by Phrack; do not present redacted fields as original."
    },
    "redaction": "emails",
    "tags": [
      "phrack"
    ]
  },
  {
    "id": "astral1",
    "path": "astral1.txt",
    "collection": "TEXTFILE",
    "title": "Astral1",
    "byteSize": 8807,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "c9d00151698a166f5db6e7395bc5599fb0bae2d3b96b1d30634d8e575bd5b229",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "textfile"
    ]
  },
  {
    "id": "astral10",
    "path": "astral10.txt",
    "collection": "TEXTFILE",
    "title": "Astral10",
    "byteSize": 18202,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "b7fd72c2d8484bc44a8f8e8787915835f93dacbc0a2f7ee08f5dbf8661ad6415",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "textfile"
    ]
  },
  {
    "id": "bnb0101",
    "path": "bnb0101.txt",
    "collection": "TEXTFILE",
    "title": "Bnb0101",
    "byteSize": 21595,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "86920c5a3f40ed4d9108c1e0987b23dd28f3c9c86465eedec13d8babb6edc688",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "textfile"
    ]
  },
  {
    "id": "bnb0102",
    "path": "bnb0102.txt",
    "collection": "TEXTFILE",
    "title": "Bnb0102",
    "byteSize": 20438,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "2f952ed55f0a9f7eb136116d48270130aac88fa448f65f2273c18ee4baef6d7f",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "textfile"
    ]
  },
  {
    "id": "ccv01n01",
    "path": "ccv01n01.txt",
    "collection": "TEXTFILE",
    "title": "Ccv01n01",
    "byteSize": 16146,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "eb59879df1fea3ae044189d921a0fd7fc05ffe1c4e93565159cd7ee56e069b0a",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "textfile"
    ]
  },
  {
    "id": "civilian-war",
    "path": "civilian.war.txt",
    "collection": "TEXTFILE",
    "title": "Civilian war",
    "byteSize": 23297,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "e565e618668060f0b49ef25d003133717cd5ca3c10f4389b220643050c14fe25",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "textfile"
    ]
  },
  {
    "id": "narc-01",
    "path": "narc-01.phk.txt",
    "collection": "TEXTFILE",
    "title": "Narc 01",
    "byteSize": 5333,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "bdd68a9dc59dc396ec533c7bd2ee814b81727a049a56e71a0ee90cd3e0be2075",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "textfile"
    ]
  },
  {
    "id": "nastyj01",
    "path": "nastyj01.txt",
    "collection": "TEXTFILE",
    "title": "Nastyj01",
    "byteSize": 75904,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "536eae3c1cda18db81bd4e6f07951f3ff4b59f14b9c25e6832e88b3bfd19ce2e",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "textfile"
    ]
  },
  {
    "id": "pirate-1",
    "path": "pirate-1.txt",
    "collection": "TEXTFILE",
    "title": "Pirate 1",
    "byteSize": 96852,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "a110652e3fa73aa3f72e267860d01d7ff23b66dadfec71e5ed19592abc3a0bc4",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "textfile"
    ]
  },
  {
    "id": "poupey01",
    "path": "poupey01.txt",
    "collection": "TEXTFILE",
    "title": "Poupey01",
    "byteSize": 9291,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "26cc2844fc949a131ad6db1b589d2f88bbd5c24ce0e471888ea937a7a23458d6",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "textfile"
    ]
  },
  {
    "id": "poupey02",
    "path": "poupey02.txt",
    "collection": "TEXTFILE",
    "title": "Poupey02",
    "byteSize": 5684,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "1975b028a66b8d2ad8a10a6859ef67ea9b65ef0d631f9b2b357e0d4fbff62888",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "textfile"
    ]
  },
  {
    "id": "poupey03",
    "path": "poupey03.txt",
    "collection": "TEXTFILE",
    "title": "Poupey03",
    "byteSize": 11330,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "6f39eb8cccb3a224a00dece4677d01912b78f24bbbe36c68828f9aea1af20e0f",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "textfile"
    ]
  },
  {
    "id": "ppic0001",
    "path": "ppic0001.txt",
    "collection": "TEXTFILE",
    "title": "Ppic0001",
    "byteSize": 27023,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "c295c8203b6c5eb9986b07dcb77943dd20af6561db61e84b15dcf7c44b993a77",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "textfile"
    ]
  },
  {
    "id": "ppic0003",
    "path": "ppic0003.txt",
    "collection": "TEXTFILE",
    "title": "Ppic0003",
    "byteSize": 5873,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "72a36ff7104917daa5ab0798f198cd68309a5d94a58be3ebdb2719e39ff21be8",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "textfile"
    ]
  },
  {
    "id": "ppic0004",
    "path": "ppic0004.txt",
    "collection": "TEXTFILE",
    "title": "Ppic0004",
    "byteSize": 11107,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "2fd50a7347771b2af0e2d581213983d8e16c48e5f9f02cf8b22455092c5f2371",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "textfile"
    ]
  },
  {
    "id": "privateline-1",
    "path": "privateline-1.phk.txt",
    "collection": "PRIVATELINE",
    "issue": 1,
    "volume": 1,
    "year": 1994,
    "title": "Private Line Issue 1",
    "byteSize": 80159,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "27bcc0ae6d2ad8905f136f6a763553c74ac81429bc3889661c2d4f87a3692b29",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "privateline"
    ]
  },
  {
    "id": "privateline-2",
    "path": "privateline-2.phk.txt",
    "collection": "PRIVATELINE",
    "issue": 2,
    "volume": 1,
    "year": 1994,
    "title": "Private Line Issue 2",
    "byteSize": 60385,
    "provenance": {
      "sourceUrl": "",
      "sourceName": "local archive",
      "rightsHolder": "unknown",
      "permission": "archival-copy",
      "retrievedAt": "2026-12-11",
      "sha256": "981b2cef4be551019f30430c6c07ce28c21125474f1af5f15e4c24c8aa662ecf",
      "status": "reconstruction",
      "notes": "Archival copy of a period document; provenance not independently verified."
    },
    "redaction": "emails",
    "tags": [
      "privateline"
    ]
  }
];
