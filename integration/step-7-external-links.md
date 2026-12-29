# External link verification

Scanned all unique external HTTP(S) anchor targets from 13,236 generated site pages and links in the Step 1–6 artifacts. The check used HTTP GET with a standard user agent, followed redirects, and recorded status without downloading protected media. Internal documentation: 473 local links, zero missing. Published external URLs: 522 checked; 476 HTTP 200, 43 HTTP 403, two HTTP 503, one HTTP 410.

HTTP 403 is an access denial, not proof a source is gone. HTTP 503 is unavailable at the time of check. HTTP 410 is gone. The last URL is in the immutable AI Libraries source; the canonical no-query TensorFlow guide returns HTTP 200 and is a proposed correction for a separately authorized source revision. Existing source URLs and translations remain byte-identical.

| HTTP status | Original URL | Source / reason |
| --- | --- | --- |
| 403 | `https://azure.microsoft.com/en-us/pricing/purchase-options/azure-account` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://cloud.google.com/discover/what-is-elt` | [data-engineering.json](../content/courses/data-engineering.json) |
| 403 | `https://cloud.google.com/learn/what-is-a-data-warehouse` | [data-engineering.json](../content/courses/data-engineering.json) |
| 403 | `https://cloud.google.com/learn/what-is-etl` | [data-engineering.json](../content/courses/data-engineering.json) |
| 403 | `https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/ec2-resource-limits.html` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/instance-types.html` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.aws.amazon.com/IAM/latest/UserGuide/root-user-best-practices.html` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/route-53-concepts.html` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.aws.amazon.com/awsaccountbilling/latest/aboutv2/free-tier-plans.html` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.aws.amazon.com/cost-management/latest/userguide/budgets-best-practices.html` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.aws.amazon.com/lambda/latest/dg/welcome.html` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.aws.amazon.com/sagemaker/latest/dg/whatis.html` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.aws.amazon.com/whitepapers/latest/aws-overview/storage-services.html` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.cloud.google.com/billing/docs/how-to/budgets` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.cloud.google.com/compute/docs/overview?hl=en` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.cloud.google.com/compute/docs/regions-zones` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.cloud.google.com/free/docs/free-cloud-features` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.cloud.google.com/gemini-enterprise-agent-platform/machine-learning/model-monitoring/overview` | [lesson-sources.js](../content/lesson-sources.js) |
| 403 | `https://docs.cloud.google.com/gemini/platform/build/rag-engine/rag-overview` | [lesson-sources.js](../content/lesson-sources.js) |
| 403 | `https://docs.cloud.google.com/gemini/platform/machine-learning` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.cloud.google.com/gemini/platform/machine-learning/training-overview?hl=en` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.cloud.google.com/gemini/platform/name-changes?hl=en` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.cloud.google.com/iam/docs/overview` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.cloud.google.com/iam/docs/service-account-overview` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.cloud.google.com/storage/docs/introduction` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://docs.cloud.google.com/tpu/docs/system-architecture-tpu-vm` | [cloud-computing.json](../content/courses/cloud-computing.json) |
| 403 | `https://mitpress.mit.edu/9780262039246/reinforcement-learning/` | [machine-learning.json](../content/technical-depth/machine-learning.json), [machine-learning.json](../content/courses/machine-learning.json) |
| 503 | `https://nlp.stanford.edu/IR-book/html/htmledition/evaluation-of-ranked-retrieval-results-1.html` | [rag-systems.json](../content/courses/rag-systems.json) |
| 503 | `https://nlp.stanford.edu/IR-book/html/htmledition/okapi-bm25-a-non-binary-model-1.html` | [rag-systems.json](../content/courses/rag-systems.json) |
| 403 | `https://www.gnu.org/software/bash/manual/html_node/Bash-Builtins.html` | [programming-languages.json](../content/courses/programming-languages.json) |
| 403 | `https://www.gnu.org/software/bash/manual/html_node/Basic-Shell-Features.html` | [programming-languages.json](../content/courses/programming-languages.json) |
| 403 | `https://www.gnu.org/software/bash/manual/html_node/Compound-Commands.html` | [programming-languages.json](../content/courses/programming-languages.json) |
| 403 | `https://www.gnu.org/software/bash/manual/html_node/Conditional-Constructs.html` | [programming-languages.json](../content/courses/programming-languages.json) |
| 403 | `https://www.gnu.org/software/bash/manual/html_node/Exit-Status.html` | [programming-languages.json](../content/courses/programming-languages.json) |
| 403 | `https://www.gnu.org/software/bash/manual/html_node/Lists.html` | [programming-languages.json](../content/courses/programming-languages.json) |
| 403 | `https://www.gnu.org/software/bash/manual/html_node/Pipelines.html` | [programming-languages.json](../content/courses/programming-languages.json) |
| 403 | `https://www.gnu.org/software/bash/manual/html_node/Positional-Parameters.html` | [programming-languages.json](../content/courses/programming-languages.json) |
| 403 | `https://www.gnu.org/software/bash/manual/html_node/Quoting.html` | [programming-languages.json](../content/courses/programming-languages.json) |
| 403 | `https://www.gnu.org/software/bash/manual/html_node/Redirections.html` | [programming-languages.json](../content/courses/programming-languages.json) |
| 403 | `https://www.gnu.org/software/bash/manual/html_node/Shell-Expansions.html` | [programming-languages.json](../content/courses/programming-languages.json) |
| 403 | `https://www.gnu.org/software/bash/manual/html_node/Shell-Functions.html` | [programming-languages.json](../content/courses/programming-languages.json) |
| 410 | `https://www.tensorflow.org/guide/keras?authuser=90` | [ai-libraries.json](../content/courses/ai-libraries.json) |

Verified alternative: [TensorFlow Keras guide](https://www.tensorflow.org/guide/keras) (HTTP 200). No replacement was made without explicit approval to alter canonical source provenance.
